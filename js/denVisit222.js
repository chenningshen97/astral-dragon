import {rooms,furniture,allowedDen,placeDen,keepsakes,standNames,exhibit,meal,fishAction,denPose,stepCub} from "./den222.js";
import {nickname} from "./nursery221.js";
import {dishes218} from "./homeNest218.js";
import {fish} from "./fishing.js";
import {lifeIcon,fishIds} from "./lifeArt.js";
import {day21} from "./calendar21.js";
import {denPreview,propHeight} from "./denArt222.js";
const {hypot,min,max,abs,round}=Math;
const btn=(id,text,cl="",off=false)=>'<button class="'+cl+'" data-action="road:extra:den:'+id+'"'+(off?' disabled':'')+'>'+text+'</button>';
const sort=(a,b)=>a[2]-b[2];
const floor=x=>438+max(0,200-min(x,1536-x))*.76;
const poses={sleep:"睡一觉",sit:"坐一会儿",read:"翻开书页",cook:"下厨",fish:"照看鱼儿",relic:"陈列藏品",tea:"喝茶",fire:"烤火",bond:"去暖巢",lamp:"开关灯",music:"拨动音乐盒"};
export class DenVisit {
 constructor(w){this.w=w;this.s=w.s;this.d=w.s.den222;}
 get items(){return this.d.rooms[this.d.room];}
 enter(id,side=0){
  const w=this.w;
  w.blur();w.until=0;if(w.note)w.note.hidden=true;this.d.inside=true;this.d.room=id;this.items.sort(sort);
  this.editing=false;this.sheet="";this.pose=null;this.history=[];this.ghost=null;this.moving=-1;
  this.since=w.t;this.fed=-30;this.near=null;this.last=-1;this.invalid="";this.rang=w.t;
  w.look.scale=1.32;w.p.x=side>0?122:side<0?1414:768;w.p.y=side?609:622;
  w.populate();
 }
 leave(){
  const w=this.w,door=w.items.find(o=>o[0]===0);
  this.d.inside=false;w.look.scale=1.06;
  w.p.x=door?.[1]??335;w.p.y=min(767,(door?.[2]??461)+63);
  w.screen("island");
 }
 to(id,side=0){
  if(!rooms[id])return;
  this.enter(id,side);this.w.sound("bellStep");this.w.save();this.panel();
 }
 key(k){
  const w=this.w;
  if(k==="Escape")return this.click(this.ghost?"cancel":this.sheet||this.pose?"close":this.editing?"edit":"out");
  if(this.editing){
   if(k==="KeyR")this.click("rotate");
   if(k==="Delete")this.click("remove");
   if(k==="KeyZ")this.click("undo");
   if(k==="KeyV")this.click("edit");
   return;
  }
  if(k==="KeyF"||k==="KeyE"||k==="Enter")return this.click(this.pose||this.sheet?"close":"use");
  if(this.sheet)return;
  if(k==="KeyV")return this.click("edit");
  if(k==="KeyN")return this.click("nest");
  if(k==="KeyJ")return this.click("out");
  if(this.pose&&/^(Arrow|Key[WASD])/.test(k))this.click("close");
  w.world.keys[k]=true;
 }
 onFloor(x,y){
  for(let pass=0;pass<2;pass++)for(let i=this.items.length-1;i>=0;i--){
   const [id,u,v]=this.items[i],width=furniture[id][1];
   if((id===8)!==!!pass||!this.editing&&!furniture[id][2])continue;
   if(abs(x-u)<width*.49&&y>v-propHeight(id)&&y<v+9)return i;
  }
  return -1;
 }
 closest(x,y,mouse){
  const w=this.w;
  let d=mouse?53:116,pick=null;
  for(const o of w.cubs){
   const dist=hypot(x-o.x,y-o.y+(mouse?35+o.height:0));
   if(dist<d){d=dist;pick={type:"cub",x:o.x,y:o.y,id:o.idx,o,name:nickname(o.p)};}
  }
  if(mouse&&pick)return pick;
  const at=mouse?this.onFloor(x,y):-1;
  for(let i=0;i<this.items.length;i++){
   const [id,u,v]=this.items[i],kind=furniture[id][2];
   if(!kind)continue;
   const dist=hypot(u-x,v-y);
   if(mouse?at===i:dist<d){
    d=dist;pick={type:"den",id:i,x:u,y:max(floor(u),v),name:poses[kind]+" · "+furniture[id][0]};
   }
  }
  return pick;
 }
 move(e){
  if(!this.ghost)return;
  const w=this.w,g=this.ghost;
  g[1]=round((e.offsetX*w.ratio-w.ox)/w.scale);g[2]=round((e.offsetY*w.ratio-w.oy)/w.scale);
  this.invalid=allowedDen(this.items,g[0],g[1],g[2],this.moving);
 }
 edit(remove){
  const w=this.w,g=this.ghost;if(!g)return;
  const old=this.items.slice(),msg=placeDen(this.s,g,this.moving,remove);
  if(msg)return w.say(msg);
  this.history.push(old);if(this.history.length>28)this.history.shift();
  this.items.sort(sort);
  w.sound("bellStep");w.save();this.click("cancel");
 }
 point(e,x,y){
  const w=this.w;w.blur();
  if(this.sheet||this.pose)return this.click("close");
  if(e.button===2)return this.click("cancel");
  if(this.editing){
   if(this.ghost){this.move(e);return this.edit(false);}
   const i=this.onFloor(x,y);if(i<0)return;
   this.moving=i;this.ghost=[...this.items[i]];this.invalid="";return this.panel();
  }
  const at=this.closest(x,y,true);
  if(at&&hypot(at.x-w.p.x,at.y-w.p.y)<116)return w.use(at);
  const u=min(1475,max(61,x));
  w.target=at||{x:u,y:min(794,max(floor(u),y))};
 }
 fox(){
  const w=this.w;
  this.pose={kind:"fox",x:w.p.x,y:w.p.y,start:w.t,left:w.p.face<0};
  this.panel();
 }
 use(i){
  const w=this.w,o=this.items[i];if(!o)return;
  const [id,x,y]=o,kind=furniture[id][2];
  this.last=i;
  if(kind==="bond")return this.click("nest");
  if(kind==="fish"||kind==="relic"||kind==="cook")this.sheet=kind;
  if(kind==="sit"||kind==="tea"||kind==="fire"||kind==="read"||kind==="sleep"){
   const bed=kind==="sleep",chair=kind==="sit"?o:!bed&&this.items.find(v=>v[0]===9&&hypot(v[1]-x,v[2]-y)<238);
   this.pose={kind:bed||kind==="read"?kind:"sit",x:chair?chair[1]:bed?x:x+(x>1130?-1:1)*111,
    y:bed?y-72:chair?chair[2]-6:y+28,start:w.t,left:chair?chair[3]>=4||kind!=="sit"&&chair[1]>x:x>1130};
   if(kind==="read")w.say(denPose(this.s,kind));
   if(kind==="fire")w.say("外面的风好大，幸好炉火还旺。");
   if(kind==="tea")w.say("一壶蜜茶配一小块苹果派。");
  }
  if(kind==="music"||kind==="lamp")w.say(denPose(this.s,kind));
  w.sound("bellStep");w.save();this.panel();
 }
 click(key){
  const w=this.w,s=this.s,d=this.d;
  const [cmd,val]=key.split(":"),n=Number(val);
  w.blur();
  if(cmd==="out")return this.leave();
  if(cmd==="room")return this.to(n);
  if(cmd==="nest")return w.screen("nest");
  if(cmd==="close"||cmd==="edit"){
   this.sheet="";this.pose=null;this.ghost=null;this.moving=-1;
   if(cmd==="edit")this.editing=!this.editing;
  }
  if(cmd==="use"){
   const at=this.closest(w.p.x,w.p.y,false);
   return at?w.use(at):w.say("走近伙伴或家具，或点击它们前往。");
  }
  if(cmd==="turn"&&this.pose?.kind==="read")w.say(denPose(s,"read"));
  if(cmd==="wake"&&this.pose?.kind==="sleep"){
   w.say(denPose(s,"wake"));this.pose=null;w.sound("bellBloom");
  }
  if(cmd==="cancel"){this.ghost=null;this.moving=-1;}
  if(this.editing){
   if(cmd==="pick"&&furniture[n]){
    if(n===15&&!s.snow222?.shop)return w.say("先去雪原找旅行商人换取音乐盒");
    this.moving=-1;this.ghost=[n,-560,-560,0,-1];this.invalid="";
   }
   if(cmd==="rotate"&&this.ghost)this.ghost[3]=(this.ghost[3]+1)%8;
   if(cmd==="remove")return this.edit(true);
   if(cmd==="undo"&&this.history.length){d.rooms[d.room]=this.history.pop();this.ghost=null;this.moving=-1;}
  }
  if(cmd==="relic"&&this.sheet==="relic"&&exhibit(s,this.last,n)){
   this.sheet="";w.say(n<0?"已收回藏品":standNames[n]+" · 已展出");w.sound("bellBloom");
  }
  if(cmd==="fish"&&this.sheet==="fish"){
   const r=fishAction(s,n);w.say(r.msg);
   if(r.ok){w.sound("bellPet");if(n===5)this.fed=w.t;}
  }
  if(cmd==="meal"&&this.sheet==="cook"){
   const r=meal(s,n);w.say(r.msg);
   if(r.ok){
    const [,x,y]=this.items[this.last];this.sheet="";w.sound("bellBloom");
    this.pose={kind:"cook",x:x+(x>1180?120:-120),y:y+42,left:x>1180,start:w.t};
   }
  }
  w.save();this.panel();
 }
 after(h){
  const w=this.w,p=w.p,t=w.t;
  if(!this.sheet&&!this.pose&&!this.editing&&t-this.since>.35){
   if(p.x<60||p.x>1476){
    const side=p.x<60?-1:1;
    return this.to((this.d.room+side+5)%5,side);
   }
   if(p.y>=800&&abs(p.x-768)<110)return this.leave();
  }
  if((this.pose?.kind==="cook"||this.pose?.kind==="fox")&&t-this.pose.start>3.3){this.pose=null;this.panel();}
  if(this.d.music&&this.items.some(isMusic)&&t-this.rang>2.75){this.rang=t;w.sound("bellStep");}
  for(let i=0;i<w.cubs.length;i++)stepCub(w,w.cubs[i],i,h,true);
 }
 sync(){
  const w=this.w,el=this.prompt;if(!el)return;
  const at=this.near=this.closest(w.p.x,w.p.y,false),name=at?at.name+"　F":"";
  el.hidden=!at;
  if(el.textContent!==name)el.textContent=name;
 }
 dialog(){
  const d=this.d,s=this.s;
  let u="";
  if(this.sheet==="cook"){
   u='<h2>蜂蜜厨房</h2><p>今日的暖雪奶汤，全家可以一起喝。<br>其余四款点心会装进灵兽乐园的餐盒。</p>'+
    btn("meal:4",d.soup===day21(s)?"今日已分享":"暖雪奶汤 · 免费","go",d.soup===day21(s))+
    dishes218.map((v,i)=>btn("meal:"+i,v.name+"　"+["薄荷","小麦","草莓","南瓜"][i]+" ×1   鱼 ×"+v.fish)).join("");
  }else if(this.sheet==="fish"){
   const a=s.life.terrace.tank;
   u='<h2>星海观赏缸</h2><p>与家园鱼缸相通 · '+a.filter(n=>n>=0).length+' / 3</p>'+
   fish.map((name,i)=>btn("fish:"+i,lifeIcon(fishIds[i])+name+"　"+(a.includes(i)?"收回":s.fish[i]?"放入":"未钓到"),"fishRow",!s.fish[i])).join("")+
   btn("fish:5","撒鱼食","go");
  }else{
   const mask=keepsakes(s),item=this.items[this.last];
   u='<h2>珍藏展台</h2><p>选择一件展出，原展台会自动腾空。</p><div class="denRelics">'+standNames.map((v,i)=>btn("relic:"+i,
     '<canvas width="84" height="84" data-k="'+(20+i)+'"></canvas><span>'+v+'<small>'+
     (mask&1<<i?item[4]===i?"展出中":"已收藏":i<8?"雪原奇遇":["群岛送信","沧海龙姬","曦羽","噬星天龙","霜龙"][i-8])+'</small></span>',
     item[4]===i?"on":"",!(mask&1<<i))).join("")+'</div>'+btn("relic:-1","收回藏品","",item[4]<0);
  }
  return '<section class="visit denSheet '+(this.items[this.last][1]>768?"left":"")+'">'+u+btn("close","关闭　Esc","minor")+'</section>';
 }
 panel(){
  let u="",w=this.w;this.prompt=null;
  if(this.sheet)u=this.dialog();
  else if(this.editing){
   const g=this.ghost;
   u='<div class="badge"><h2>'+rooms[this.d.room]+' · '+this.items.length+' / 30</h2><small>'+
   (g?furniture[g[0]][0]+'　点击放下 · 右键取消':'点击家具移动，或从下方选取新物件')+'</small></div><div class="strip">'+
   (g?btn("rotate","旋转 R")+(this.moving<0?"":btn("remove","收起 Del"))+btn("cancel","取消"):"")+btn("undo","撤销 Z","",!this.history.length)+btn("edit","完成 V","go")+'</div>';
   if(!g)u+='<div class="dock">'+furniture.map((v,i)=>btn("pick:"+i,'<canvas data-k="'+i+'" width="112" height="98"></canvas>'+(i===15&&!this.s.snow222?.shop?"未解锁":v[3]))).join("")+'</div>';
  }else if(this.pose){
   const kind=this.pose.kind;
   u='<div class="denActions">'+(kind==="sleep"?btn("wake",this.d.bedtime===day21(this.s)?"打个盹":"睡到清晨","go"):kind==="read"?btn("turn","翻一页","go"):"")+btn("close","起身 F")+'</div>';
  }else{
   u='<nav class="denNav">'+rooms.map((name,i)=>btn("room:"+i,name,i===this.d.room?"on":"")).join("")+'</nav>'+
    '<div class="strip">'+btn("nest","暖巢 N")+btn("edit","布置 V")+btn("out","庭院 Esc")+'</div>'+
    '<div class="tips">WASD 移动　F 互动　左右换房</div>'+btn("use","","use go")+
    '<div class="denExit">庭院　⌄</div>';
  }
  w.board.innerHTML=u;
  this.prompt=w.board.querySelector(".use");
  for(const el of w.board.querySelectorAll("canvas[data-k]"))denPreview(el.getContext("2d"),+el.dataset.k);
  this.sync();
 }
}
const isMusic=o=>o[0]===15;
