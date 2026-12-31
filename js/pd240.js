import {companions,care,traits,stages,favourite,bond,remain,join,remember,rainBit,trailBit} from "./pdState240.js";
import {paintPack,makeHand} from "./pdCamp240.js";
import {hue,clamp,gleam,oval} from "./pdActors240.js";
export {packState} from "./pdState240.js";
export {makeActors,PACK_ART} from "./pdActors240.js";

const {hypot,min,max,exp,sin,cos,abs}=Math;
const careKeys=["KeyA","KeyS","KeyD","KeyF","KeyZ","KeyX","KeyC","KeyV"];
const responses=[
 "眯着眼睛，把额头又往手心挪了一点。","脸颊好软。它也想蹭蹭你！","咕噜噜……舒服得快要睡着了。",
 "悄悄数着你的心跳。","把最后一颗星果留给了你。","梦里也要枕着你的袖口。",
 "一串小泡泡飞上了露弥的鼻尖。","梳下的第一根绒毛，夹进了手记。"
];
const lines=[
 "靠得再近一点，这样就不会走丢了。","它在看月亮，耳朵却一直朝着你。","顺着果香，它找到了你的行囊。",
 "一听见远处的汽笛，它就往你身后躲。","它总会先一步，替你看清前路。","落叶一动，它已经扑了上去。"
];
export const memoryText=[
 "第一次把额头交给你","被揉成一只小团子","第一次发出呼噜声","在你的怀里听见心跳",
 "我们分了一碗星果","睡醒时你还在旁边","追过月光里的泡泡","星尘沾满了小木梳","暴雨里，同撑一把伞","一起走过第一段长路"
];
export class Pack240{
 constructor(api){
  this.api=api;this.d=api.d;this.pack=api.d.pack;this.i=this.pack.chosen;
  if(this.i===4&&!this.d.chapter)this.i=0;
  this.t=this.age=this.flash=this.switching=this.lock=this.noteTime=0;
  this.index=this.memory=this.active=-1;
  this.message="";this.reach=makeHand(api.img?.("care221"));this.flex=0;
  this.view={tier:0,elapsed:0,shadow:false,gesture:""};
 }
 note(text){this.message=text;this.noteTime=2.6;}
 close(){
  this.api.save();this.api.finish();
 }
 select(i){
  if(i===4&&!this.d.chapter){this.note("先去星落大陆完成第一章，取回星尘蛋。");return;}
  if(this.i===i)return;
  this.pack.chosen=this.i=i;this.noteTime=this.flash=0;
  this.switching=.34;this.active=this.memory=-1;
  this.api.sound("bellCall");this.api.save();
 }
 swap(pos){
  if(this.i===4){this.note("小家伙会一路跟着你，不占双灵的位置。");return;}
  if(!join(this.d,this.i,pos))return;
  this.note(companions[this.i]+(pos?"　已就位支援":"　领队出发"));
  this.api.sound("bellCall");this.api.save();
 }
 play(j){
  if(this.lock>0||this.flash>0||this.active>=0)return;
  this.age=0;this.lock=.27;this.active=j;this.memory=-1;
  this.api.sound("bellPet");this.noteTime=0;
 }
 key(key,down){
  if(!down)return;
  if(key==="Escape")return this.close();
  if(this.flash>0||this.active>=0)return;
  if(key==="KeyQ"||key==="KeyW")return this.swap(+(key==="KeyW"));
  if(/^Digit[1-5]$/.test(key))return this.select(+key[5]-1);
  const delta=key==="ArrowUp"||key==="ArrowLeft"?-1:key==="ArrowDown"||key==="ArrowRight"?1:0;
  if(delta){const n=this.d.chapter?5:4;return this.select((n+this.i+delta)%n);}
  const a=this.pack.animals[this.i];
  if(key==="KeyT"){
   a.temper=(a.temper+1)%traits.length;this.api.save();
   this.note(lines[a.temper]);this.api.sound("bellPet");return;
  }
  if(key==="KeyB"){
   if(!a.memories){this.note("试试下方的互动，留下第一份回忆。");return;}
   for(let j=0;j<memoryText.length;j++){
    this.memory=(this.memory+1)%memoryText.length;
    if(a.memories&1<<this.memory)break;
   }
   this.note("「"+memoryText[this.memory]+"」");this.api.sound("bellCall");return;
  }
  const j=careKeys.indexOf(key);
  if(j>=0)this.play(j);
  if(key==="Enter")this.play(favourite[a.temper]);
 }
 pointer(x,y,down){
  if(!down)return;
  if(x>=1284&&x<1417&&y>=26&&y<78)return this.key("Escape",true);
  if(x>26&&x<279&&y>=137&&y<647)return this.key("Digit"+(1+Math.floor((y-137)/102)),true);
  if(x>=118&&x<1322&&y>=687&&y<776)return this.key(careKeys[Math.floor((x-118)/150.5)],true);
  if(x>=1120&&x<=1399){
   if(y>=276&&y<=318)return this.key("KeyT",true);
   if(y>=439&&y<=499)return this.key("KeyB",true);
   if(y>=557&&y<=617)return this.key(x<1260?"KeyQ":"KeyW",true);
  }
  if(x>713&&x<1087&&y>257&&y<590)this.play(0);
 }
 step(h){
  this.t+=h;this.age+=h;
  this.lock=max(0,this.lock-h);this.flash=max(0,this.flash-h);
  this.switching=max(0,this.switching-h);this.noteTime=max(0,this.noteTime-h);
  if(this.active<0||this.age<(this.api.lite?1.65:2.94))return;
  const j=this.active;this.active=-1;
  const result=bond(this.d,this.i,j);
  if(result){
   if(result.evolve){
    this.flash=1.76;this.note("长大了　·　"+stages[this.d.hatched]);
    this.api.sound("evolve");
   }else{
    this.note((result.liked?"最喜欢的时光　·　":"")+responses[j]+(result.gain?"　信赖 +"+result.gain:""));
    this.api.sound("bellPet");
   }
   this.api.save();
  }
 }
 draw(c){paintPack(c,this,packInfo(this));}
}
export function packInfo(mode){
 const name=mode.i===4&&mode.d.chapter<6?"星麒麟 · 小家伙":companions[mode.i],a=mode.pack.animals[mode.i],egg=mode.i===4&&!mode.d.hatched;
 return {
  name,trait:traits[a.temper],fave:care[favourite[a.temper]],
  stage:mode.i===4?stages[mode.d.hatched]:mode.d.pair[0]===mode.i?"领队":mode.d.pair[1]===mode.i?"支援":"休息中",
  hint:mode.i===4?remain(mode.d):lines[a.temper],
  text:mode.noteTime>0?mode.message:mode.active>=0?name+"　·　"+care[mode.active]:
    egg?"壳里传来轻轻的回声。按 Enter 陪它一会儿。":lines[a.temper]
 };
}

function follower(id){
 return {id,x:NaN,y:0,face:1,speed:0,turn:0,vx:0,vy:0,run:0,phase:0,stumble:0,mark:0,parked:true,
  opts:{gesture:"",turn:0,elapsed:0,pace:0}};
}
// Always simulate at the caller's fixed dt. Followers are not actors in the
// collision world, so a canopy detour never pushes the player into a portal.
export class Caravan240{
 constructor(api){
  this.api=api;this.d=api.d;this.t=this.idle=this.rain=0;
  this.slots=[follower(0),follower(1),follower(4)];this.prevX=NaN;this.prevY=0;
 }
 step(h,x,y,face,moving,rain,mount=-1){
  if(!(h>0))return;
  this.t+=h;this.idle=moving?0:this.idle+h;this.rain=rain?this.rain+h:0;
  const d=this.d,dt=min(.06,h),stride=hypot(x-this.prevX,y-this.prevY);
  const travel=Number.isFinite(stride)&&stride<20&&moving?stride:0;
  this.prevX=x;this.prevY=y;
  for(let n=0;n<3;n++){
   const p=this.slots[n],id=p.id=n===2?4:d.pair[n];
   p.parked=id===mount||id===4&&(d.chapter<1||d.hatched<1);
   if(p.parked){p.x=NaN;continue;}
   const a=d.pack.animals[id],k=a.temper,q=this.t*1.52+id*2.49;
   a.steps=min(12000,a.steps+travel);
   if(a.steps>=3000)remember(d,id,trailBit);
   if(this.rain>=1.65)remember(d,id,rainBit);
   const curl=!!(rain&&a.memories&rainBit&&k!==4);
   const resting=this.idle>1.1,side=n===0?-1:1,lead=k===4&&n===0;
   const timid=k===3||curl,near=k===0;
   // Brave guardians scout, shy ones fall behind, proud companions feign
   // disinterest. The two restless pets orbit each other on a shared clock.
   let tx=x+(n===2? -face*82:resting?side*(near?78:108):face*(lead?99:-(n===0?114:183)));
   let ty=y+(n===2?31:n===0?-39:-11);
   if(timid){tx=x-face*(66+43*n);ty=y-(n===0?18:n===1?48:-24);}
   if(resting&&!timid){
    if(n===2){tx=x+face*34;ty=y+46;}
    else if(k===5||k===2){
     tx+=cos(q)*38;ty+=sin(q)*19;
    }else if(k===1)tx+=side*24;
   }
   tx=max(41,min(1879,tx));ty=min(1020,max(380,ty));
   if(!Number.isFinite(p.x)||hypot(x-p.x,y-p.y)>525){
    p.x=tx;p.y=ty;p.vx=p.vy=0;p.face=face;p.stumble=0;
   }
   const rate=near?12:n===2?8.2:9.4;
   const oldX=p.x,oldY=p.y;
   // Critically damped spring, closed-form integration independent of FPS.
   const u=exp(-rate*dt),dx=p.x-tx,dy=p.y-ty;
   const X=p.vx+dx*rate,Y=p.vy+dy*rate;
   p.x=tx+(dx+X*dt)*u;p.y=ty+(dy+Y*dt)*u;
   p.vx=(p.vx-rate*X*dt)*u;p.vy=(p.vy-rate*Y*dt)*u;
   const dist=hypot(p.x-oldX,p.y-oldY),speed=min(1,dist/(dt*193));
   p.run+=(speed-p.run)*(1-exp(-17*dt));
   p.phase=(p.phase+dist/(id>2?95:79))%1;
   const dir=abs(p.vx)>30?Math.sign(p.vx):resting?Math.sign(x-p.x)*(k===1?-1:1):face;
   if(dir&&dir!==p.face){p.turn=1;p.face=dir;}
   p.turn=max(0,p.turn-dt*7.8);
   const o=p.opts;
   if(id===4&&d.hatched===1&&moving&&p.run>.65&&a.steps>p.mark+1080){p.stumble=.58;p.mark=a.steps;}
   p.stumble=max(0,p.stumble-dt);
   const gesture=curl?"shelter":this.idle>7&&(k===0||k===3)?"nap":!resting?"":k===0?"stroke":k===3?"peek":k===4?"alert":k===5?"chase":k===2?"lick":"preen";
   o.elapsed=gesture!==o.gesture?0:o.elapsed+h;o.gesture=gesture;o.pace=p.run;o.turn=p.turn;
  }
 }
 draw(c,h=90){
  for(let i=0;i<3;i++){
   const p=this.slots[i];if(p.parked)continue;
   const size=h*(i===2?[0,.79,1,1.07][this.d.hatched]:i===0?1:.89);
   const hop=p.stumble>0?sin(p.stumble/.58*Math.PI):0;
   c.save();c.translate(p.x,p.y);
   if(hop){c.rotate(p.face*.29*hop);c.scale(1,1-hop*.11);}
   this.api.pet(c,p.id,0,0,size,p.face,p.run>.07?"walk":"idle",p.phase,p.opts);
   if(p.opts.gesture==="chase"&&!this.api.lite){
    const f=this.t*3.25+p.id,xx=44*p.face+sin(f)*17,yy=-size-12*cos(.64*f);
    oval(c,xx-4,yy,4,5+3*sin(f*6),"#ffddb4",-.42);
    oval(c,xx+4,yy,4,6+3*sin(f*6),"#faadca",.42);
    gleam(c,xx,yy,5,hue[p.id]);
   }
   c.restore();
  }
 }
}
