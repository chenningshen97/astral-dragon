import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,preserveOriginal,backupKey,needsMigration} from "../js/story.js";
import {legends,tracks,site232,invoke232,need232,awaken232} from "../js/covenant232.js";
import {STOPS,ports,dist211,snap211,path211,follow211} from "../js/roads211.js";
import {reward232} from "../js/hiddenState232.js";
import {Veil232} from "../js/veil232.js";
import {paintSeals,sealCast} from "../js/veilArt232.js";
import {guardians,pose231} from "../js/guardian231.js";
import {regalia232,keepsakes232,prepareCharms232} from "../js/regalia232.js";

test("三个旧槽分别备份，2.3.1 原有资源和神兽不变，读档补齐山海拾遗",()=>{
 const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 for(let i=1;i<4;i++){
  const s=fresh();
  delete s.veil232;s.coins=771*i;s.spirits.active=i;s.spirits.pack[i].owned=true;s.spirits.pack[i].xp=143;
  const data=JSON.stringify(s),key=backupKey(i);
  assert.equal(needsMigration(data),true);
  db.set(key,"旧备份 "+i);preserveOriginal(storage,i,data);preserveOriginal(storage,i,data);
  assert.equal(db.get(key),"旧备份 "+i);assert.equal(db.get(key+".pre232"),data);assert.equal(db.has(key+".pre232.1"),false);
  const next=parseSave(data);
  assert.deepEqual(next.veil232,fresh().veil232);assert.equal(next.coins,s.coins);
  assert.deepEqual(next.spirits,s.spirits);
  assert.equal(needsMigration(JSON.stringify(next)),false);
 }
 const s=fresh();s.veil232={opened:-1,seals:"15",cleared:1.2,trail:3,choices:400,evolved:{},omens:{active:7}};
 assert.deepEqual(parseSave(JSON.stringify(s)).veil232,fresh().veil232);
});
test("原野四处入口和两段白虎线索均可步行，来路与 27 个旧地标不冲突",()=>{
 assert.equal(STOPS.length,27);
 for(const q of [...legends,...tracks]){
  assert.ok(snap211(q.layer,q.x,q.y).offset<.01);
  assert.ok(STOPS.every(a=>a.layer||dist211(q,a)>60));
  for(const start of [ports.zone0,ports.farm,ports.zone9]){
   const p={x:start.x,y:start.y,layer:start.layer},travel={path:path211(p,q),step:1,wait:0};
   assert.equal(follow211(p,travel,9999),"done");assert.equal(p.layer,0);assert.equal(dist211(p,q),0);
  }
 }
});
test("借灵寻路、星契分支与重演奖励互相独立，青龙和玄武共用水帘洞首通",()=>{
 for(const choice of [0,1]){
  let s=fresh();const start=s.coins,ore=s.ore;
  for(const i of [3,2,0,1]){
   const r=legends[i].room;
   if(i===1)for(let n=0;n<2;n++){
    assert.equal(site232(s,i),tracks[n]);invoke232(s,i);s=parseSave(JSON.stringify(s));
    assert.equal(s.veil232.trail,n+1);assert.equal(s.veil232.seals&2,0);
   }
   assert.equal(site232(s,i),legends[i]);assert.ok(invoke232(s,i));
   assert.equal(invoke232(s,i),"");
   assert.equal(awaken232(s,i,choice),false);
   const first=i!==0;
   assert.equal(!!reward232(s,r),first);assert.equal(!!reward232(s,r,true),first);
   assert.equal(awaken232(s,i,choice),false);
   s.spirits.pack[i].owned=true;assert.equal(need232(s,i),"");
   assert.equal(awaken232(s,i,choice),true);assert.equal(awaken232(s,i,choice),false);
   s=parseSave(JSON.stringify(s));assert.equal(s.spirits.pack[i].xp,38);
   assert.equal(!!(s.veil232.choices&1<<i),!!choice);
  }
  assert.equal(s.coins-start,780);assert.equal(s.ore-ore,64);
  assert.deepEqual(["opened","cleared","relics","evolved","seals"].map(k=>s.veil232[k]),[7,7,7,15,15]);
 }
});
test("开路计时固定步推进，远距离只能导航，重演不重复发放灵契与星矿",()=>{
 for(const lite of [false,true]){
  const s=fresh(),p={x:700,y:600,layer:0};s.spirits.pack[1].owned=true;
  const w={s,p,t:0,lite,root:{dataset:{}},el:()=>({}),env:{sound(){}},blur(){},use:{},stop(){},toast(){},save(){},navigate(a){this.dest=a;}};
  const v=new Veil232(w,()=>.4);v.i=1;v.click("go");assert.equal(v.cast,null);assert.equal(w.dest,tracks[0]);
  for(let n=0;n<4;n++){
   Object.assign(p,site232(s,1));v.click(n===3?"again":"go");
   assert.ok(v.cast);v.step(1/120);assert.ok(v.cast);
   for(let j=0;j<202;j++)v.step(1/120);
   assert.equal(v.cast,null);
  }
  assert.equal(s.ore,12);assert.equal(s.spirits.pack[1].xp,12);
 }
});
test("四处机关、十二种星契装饰和小屋陈设绘制平衡，不分配新渐变",()=>{
 let depth=0;
 const c=new Proxy({globalAlpha:1},{get(o,k){
  if(k in o)return o[k];
  return (...args)=>{
   if(k==="save")depth++;if(k==="restore")depth--;
   assert.ok(depth>=0);assert.doesNotMatch(k,/Gradient/);
   for(const a of args)if(typeof a==="number")assert.ok(Number.isFinite(a),k);
  };
 }});
 prepareCharms232({width:1254});
 const s=fresh(),w={s,p:{x:1000,y:400},layer:0,t:.5,assets:{gates232:{width:1254}}};
 s.veil232.evolved=15;s.veil232.trail=2;
 for(let i=0;i<4;i++){
  w.p=legends[i];
  for(let j=0;j<=15;j++){
   const t=j/9,cast={i,site:w.p,age:j/15,duration:1},v={s,w,v:s.veil232,cast};
   paintSeals(c,v,false);sealCast(c,v);keepsakes232(c,s,t,false);
   const pose=pose231({},i,t,false,0,0,"vow",-1,0,t);
   for(let k=0;k<3;k++)regalia232(c,i,k,guardians[3*i+k],pose,t,false);
   assert.equal(depth,0);
  }
 }
});
