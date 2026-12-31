import test from "node:test";
import assert from "node:assert/strict";
import {Rail240} from "../js/rail240.js";
import {railState,jobWhere,puzzles} from "../js/railState240.js";
import {chapters,errands,zones} from "../js/book240.js";
import {FIXED_DT} from "../js/perf.js";

// Exercise the actual menu, key dispatch, navigation, proximity and story
// methods. Only DOM, loading, disk and rendering are replaced in this fixture.
function traveller(saved={}){
 const w=Object.create(Rail240.prototype);
 const s=JSON.parse(JSON.stringify({coins:0,ore:0,...saved}));
 const d=s.rail240=railState(s.rail240);
 const menu={
  innerHTML:"",
  replaceChildren(){this.innerHTML="";},
  querySelector(selector){
   const attribute=selector.slice(1,-1);
   const button=this.innerHTML.match(/<button\b[^>]*>/g)?.find(tag=>tag.includes(attribute));
   if(!button)return null;
   const id=button.match(/data-rail="([^"]+)"/)[1];
   return {click:()=>w.click(id)};
  }
 };
 Object.assign(w,{
  d,s,menu,keys:{},pose:{},pin:false,face:1,speed:0,api:{},ax:875,ay:830,ready:true,
  clockTime:0,t:0,jump:0,auto:0,stepSound:0,hudTimer:0,stride:0,nodes:[],fx:[],mount:-1,
  root:{classList:{remove(){}},style:{setProperty(){}},dataset:{}},bar:{},toast:{},
  view:{toDataURL:()=>"data:image/png;base64,"},party:{step(){}},burst(){},sound(){},
  save(){this.auto=0;this.saved=JSON.stringify(this.s);},
  need(names,done){done();}
 });
 w.open();w.locate();return w;
}
function reload(w){
 assert.ok(w.saved,"progress must have been saved before reload");
 return traveller(JSON.parse(w.saved));
}
function tick(w){
 w.t+=FIXED_DT;
 w.field(FIXED_DT);
}
function walk(w){
 for(let n=0;n<6000&&w.mode==="field"&&w.route;n++)tick(w);
 assert.equal(w.mode,"field");
 assert.ok(!w.route,"navigation did not reach a stop");
}
function follow(w,kind){
 assert.equal(w.mode,"field");
 if(!w.route)w.key("KeyQ");
 walk(w);
 assert.equal(w.near?.kind,kind,"auto-route should stop within the intended F prompt");
}
function photograph(w){
 const previous=globalThis.document;
 let exported=false;
 globalThis.document={createElement(name){assert.equal(name,"a");return {click(){exported=true;}};}};
 try{w.key("KeyF");}finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
 assert.ok(exported);
 assert.ok(w.d.photos&1<<w.d.area);
}

for(const [i,zone] of zones.entries()){
 test("Rail route · "+zone[0]+" · five errands with save/load, Q, F and cross-station delivery",()=>{
  let w=traveller({rail240:{area:i,city:5,chapter:15,clears:63,signs:63,x:450,y:650}});
  for(let j=0;j<5;j++){
   const id=i*5+j;
   assert.equal(w.d.area,i);
   w.click("jobs");w.key("Digit"+(1+j));
   assert.equal(w.d.job,id,errands[id][0]);
   w=reload(w);
   assert.equal(w.d.job,id);
   w.click("pin:1");
   if(j===0){
    for(let k=0;k<3;k++){
     follow(w,"cargo"+k);w.key("KeyF");
     if(k<2){
      w=reload(w);
      assert.equal(w.d.parcel,(1<<(k+1))-1);
      assert.equal(w.node("cargo"+k),undefined);
      w.click("pin:1");
     }
    }
   }else if(j===1){
    // The hidden sound must be discovered on foot before F is allowed.
    const n=w.node("listen");assert.ok(!n.revealed);
    w.navigate({point:true,x:n.x,y:n.y});walk(w);
    assert.equal(n.revealed,true);assert.equal(w.near,n);w.key("KeyF");
   }else if(j===2){
    follow(w,"nest");
    for(let k=0;k<900;k++)tick(w);
    w.key("KeyF");
   }else if(j===3){
    follow(w,"pose");w.key("KeyF");assert.equal(w.mode,"photo");photograph(w);
   }else{
    follow(w,"host");assert.equal(w.d.area,jobWhere(id));
    w.key("KeyF");
   }
   assert.equal(w.mode,"thanks",errands[id][0]);
   w=reload(w);
   assert.equal(w.d.job,-1);
   assert.equal(w.d.parcel,0);
   assert.ok(w.d.side&1<<id);
   assert.equal(w.s.coins,125*(j+1));
   assert.equal(w.d.tickets,30*(j+1));
  }
  assert.equal((w.d.side>>>(5*i))&31,31);
 });
}
for(const prepared of [false,true]){
 test("Rail route · 15 chapters "+(prepared?"on an already cleared map":"from the first bell"),()=>{
  let w=traveller(prepared?{rail240:{city:5,clears:63,signs:63}}:{});
  for(const [j,c] of chapters.entries()){
   follow(w,c[1]);assert.equal(w.d.area,c[0]);
   w.key("KeyF");
   if(w.mode==="puzzle"){
    for(const n of puzzles[c[0]][3])w.key("Digit"+(n+1));
   }
   if(w.mode==="fight"){
    // Combat mechanics are covered in hunt240.test.js. Simulate a win at
    // the same boundary as the hunt's finish callback.
    w.scene="hunt";w.finish(true);
   }
   if(w.mode==="works"){
    w.key("KeyF");
    if(w.mode==="field"){follow(w,"works");w.key("KeyF");w.key("KeyF");}
   }
   assert.equal(w.mode,"story",c[2]);
   for(let k=4;k<c.length;k++)w.key("KeyF");
   if(j===14){assert.equal(w.mode,"ending");w.key("Digit1");assert.equal(w.mode,"finale");}
   w=reload(w);
   assert.equal(w.d.chapter,j+1,c[2]);
  }
  assert.equal(w.d.clears,63);
  assert.equal(w.d.signs,63);
  assert.equal(w.d.endings,1);
  assert.ok(w.d.city>=2);
 });
}
test("Rail route · dismissing the retreat sheet resumes the challenge",()=>{
 const w=traveller();w.scene="hunt";w.sub={blur(){}};w.open("play");
 w.key("Escape");assert.equal(w.mode,"retreat");
 w.click("return");assert.equal(w.mode,"play");assert.ok(w.sub);
 w.key("Escape");w.click("retreat");assert.equal(w.mode,"field");assert.equal(w.sub,null);
});
