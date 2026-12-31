// Six playable routes to the station chests. Checkpoints are local to a trip;
// claiming a chest is the sole persistent transition, handled by the rail save.
import {paintPath240,pathVeils} from "./pathArt240.js";
const {min,max,hypot,sin,cos,PI}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const length=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const rowY=[
 [559,498,647,547,448,554,662,568,464,573],
 [565,492,544,472,600,537,513,434,491,562],
 [604,511,457,548,625,529,448,564,466,561],
 [],
 [552,401,488,620,518,402,496,629,521,484]
];
const press=["KeyW","KeyA","KeyS","KeyD"],arrows=["ArrowUp","ArrowLeft","ArrowDown","ArrowRight"];
const rungs=[{x:722,y:319},{x:414,y:495},{x:722,y:650},{x:1029,y:495}];
const reflections=[
 [{x:959,y:405},{x:477,y:666}],
 [{x:486,y:317},{x:965,y:581}],
 [{x:915,y:327},{x:677,y:633}]
];
export const pathNames=["樱灯渡","翡翠悬桥","玄石熔池","月镜回廊","风蚀碑廊","天仪星桥"];
export const routes=[
 "驾舟穿过九盏花灯，靠近按 F 点亮。",
 "按空格抓藤，摆到金色落点上方再按一次松手。",
 "在前方石面变蓝时按空格起跳。按 F 可以冰封它。",
 "让倒影踩住下方月盘，按空格定影，再走上方日盘按 F。",
 "顺风穿过石碑，风起前躲到光圈中。空格冲刺。",
 "记住星台亮起的顺序，用 WASD 回应。按 F 重听。"
];
function buildNodes(id){
 if(id===3||id===5)return [];
 return rowY[id].map((y,i)=>({x:165+i*(id===1?278:id===4?301:261),y}));
}
function resetTravel(p,n){
 p.x=n.x;p.y=n.y;p.run=p.air=p.phase=0;
}
export class Path240{
 constructor(id,api){
  this.id=id;this.veils=pathVeils(id);this.api=api;this.nodes=buildNodes(id);
  this.t=this.cam=this.wind=this.progress=this.checkpoint=0;
  this.message="";this.messageTime=this.pulse=0;
  this.slide=this.shelter=this.cool=this.frost=0;
  this.fall=this.pickup=this.kick=0;this.ended=false;
  this.target=this.jump=null;
  this.keys=Object.create(null);this.guide=id===0?0:id===2?3:id===3?2:1;
  this.goal=this.nodes.length?this.nodes.length-1:3;
  this.p={x:720,y:500,face:1,phase:0,run:0,air:0};
  this.actor={dx:1,dy:0,pace:0,shadow:true,jump:0};
  this.stars=[[3,0,1],[2,1,3,0],[1,0,2,3,2]];this.answer=0;this.echo=0;this.rune=-1;
  this.shade={x:720,y:596,frozen:false};
  this.particles=Array.from({length:96},()=>({age:0}));this.idx=0;
  this.restore();
 }
 get done(){return this.progress>=this.goal;}
 get now(){return this.nodes[this.progress];}
 get next(){return this.nodes[this.progress+1];}
 get chest(){return this.nodes.length?this.now:this.id===3?this.mirror[0]:this.center;}
 get center(){return center;}
 get mirror(){return reflections[min(2,this.progress)];}
 get sequence(){return this.stars[min(this.progress,2)];}
 get pads(){return rungs;}
 get lit(){return this.echo>0&&this.echo<=this.sequence.length*.76&&this.echo%.76>.16?this.sequence[max(0,this.sequence.length-Math.ceil(this.echo/.76))]:-1;}
 get danger(){return this.wind>3.49;}
 get canLand(){
  return !!this.jump&&this.jump.age>=.74*this.jump.total&&this.jump.age<1.14*this.jump.total;
 }
 cold(i){return i===0||i<=this.progress||i%3===0||this.frost>0&&i===this.progress+1||this.ice(i)<.61;}
 ice(i){return (this.t*.408+i*.364)%1;}
 blur(){this.keys=Object.create(null);this.target=null;}
 sound(k){this.api.sound?.(k);}
 say(line,t=1.48){this.message=line;this.messageTime=t;}
 burst(x,y,ink="#fff2ba"){
  for(let i=0;i<(this.api.lite?5:17);i++){
   const q=this.particles[this.idx++%this.particles.length],a=i*2.4,v=32+(i*73)%151;
   q.x=x;q.y=y-10;q.age=q.life=.37+.027*(i%8);q.vx=cos(a)*v;q.vy=sin(a)*v-79;q.ink=ink;
  }
 }
 restore(){
  this.blur();this.jump=null;this.kick=this.fall=this.frost=this.slide=this.pulse=0;
  this.progress=this.checkpoint;this.shade.frozen=false;
  if(this.id===5){this.listen();resetTravel(this.p,center);}
  else if(this.id===3){resetTravel(this.p,center);this.p.x=this.shade.x=718;this.p.y=375;this.shade.y=615;}
  else resetTravel(this.p,this.now);
  this.wind=.2;this.shelter=0;this.cam=this.desiredCamera();
 }
 desiredCamera(){
  if(!this.nodes.length)return 0;
  return clamp(this.p.x-505,0,this.nodes[this.goal].x-1246);
 }
 listen(){
  this.answer=0;this.kick=0;this.echo=this.sequence.length*.76+.19;this.rune=-1;
  this.pulse=0;this.target=null;this.p.x=center.x;this.p.y=center.y;
 }
 mistake(line){
  if(this.done||this.fall)return;
  this.fall=.52;this.say(line,2.35);this.sound("heart219");this.target=null;this.jump=null;
 }
 passed(){
  if(this.done)return;
  this.progress++;this.pulse=.63;this.burst(this.p.x,this.p.y);
  this.sound(this.done?"bellBloom":"bellCall");
  if(!this.nodes.length||!this.id||this.progress%3===0)this.checkpoint=this.progress;
  this.target=null;
  if(this.done){
   this.p.run=this.p.air=this.slide=0;
   this.say("宝匣出现了　·　靠近按 F 开启",4);return;
  }
  if(this.id===5)this.listen();
  if(this.id===3)this.shade.frozen=false;
  if(this.progress===this.checkpoint)this.say("已点亮第 "+this.progress+" 处路标",.95);
 }
 walkTo(x,y,action=""){
  this.target={x,y,action};
 }
 collect(){
  if(this.pickup||this.ended)return;
  const chest=this.chest;
  if(length(this.p,chest)>99)return this.walkTo(chest.x,chest.y,"collect");
  this.pulse=.8;this.pickup=.85;this.sound("bellBloom");this.burst(chest.x,chest.y-53);
  this.blur();
 }
 moor(){
  if(length(this.p,this.next)<87)this.passed();
  else this.walkTo(this.next.x,this.next.y,"light");
 }
 vine(){
  if(!this.jump){
   this.jump={x:this.now.x,y:this.now.y,tx:this.next.x,ty:this.next.y,age:0,total:1.32,release:false};
   this.p.face=1;this.sound("bellStep");this.messageTime=0;
  }else if(!this.jump.release){
   if(!this.canLand){this.mistake("落脚偏了。等金环合拢再松手。");return;}
   const a=this.jump;
   a.release=true;a.x=this.p.x;a.y=this.p.y;a.age=0;a.total=.31;
   this.sound("bellStep");
  }
 }
 vault(){
  if(this.jump)return;
  this.p.face=1;this.sound("bellStep");
  this.jump={x:this.now.x,y:this.now.y,tx:this.next.x,ty:this.next.y,age:0,total:.63,release:true,safe:this.cold(this.progress+1)};
  this.messageTime=0;
 }
 freeze(){
  if(this.jump||this.cool)return;
  this.cool=5;this.frost=2.7;this.burst(this.next.x,this.next.y,"#88ffff");
  this.say("玄武已封住下一块熔岩",1.2);this.sound("ring219");
 }
 bind(){
  const o=this.shade;this.target=null;
  if(o.frozen){o.frozen=false;this.sound("bellStep");return;}
  const n=this.mirror[1];
  if(length(o,n)<63){o.frozen=true;this.sound("bellCall");this.burst(o.x,o.y,"#beeeff");this.say("倒影已留在月盘，走上方日盘按 F");}
  else this.walkTo(n.x,990-n.y,"reflect");
 }
 reflect(){
  if(!this.shade.frozen)return this.bind();
  const n=this.mirror[0];
  if(length(this.p,n)<62){this.passed();return;}
  this.walkTo(n.x,n.y,"join");
 }
 chime(i){
  if(this.echo||this.answer>=this.sequence.length)return;
  if(i!==this.sequence[this.answer]){
   this.listen();this.say("再听一次，留意星台的记号。",1.35);this.sound("heart219");return;
  }
  this.rune=i;this.answer++;this.sound("bellPet");this.kick=.36;this.burst(rungs[i].x,rungs[i].y,"#b8eaff");
 }
 key(code,down){
  if(!down){this.keys[code]=false;return;}
  if(this.keys[code]||this.fall||this.ended||this.pickup)return;
  this.keys[code]=true;
  const act=code==="KeyF"||code==="Enter"||code==="KeyE";
  const jump=code==="Space";
  const dir=max(press.indexOf(code),arrows.indexOf(code));
  if(dir>=0)this.target=null;
  if(this.done){if(act||jump)this.collect();return;}
  switch(this.id){
   case 0:
    if(act)this.moor();
    if(jump&&!this.cool){this.slide=.34;this.cool=.81;this.sound("bellStep");}
    break;
   case 1:
    if(act||jump)this.vine();break;
   case 2:
    if(act)this.freeze();
    if(jump)this.vault();
    break;
   case 3:
    if(jump)this.bind();
    if(act)this.reflect();
    break;
   case 4:
    if(jump&&!this.cool){this.slide=.34;this.cool=.93;this.sound("bellStep");}
    if(act)this.walkTo(this.next.x,this.next.y);
    break;
   case 5:
    if(dir>=0)this.chime(dir);
    if((act||jump)&&!this.echo&&this.answer!==this.sequence.length)this.listen();
    break;
  }
 }
 pointer(x,y,down=true){
  if(!down||this.fall||this.ended||this.pickup)return;
  if(this.done){this.collect();return;}
  if(y>716&&x>916){
   const code=x>1176?"KeyF":"Space";
   this.key(code,true);this.key(code,false);return;
  }
  const wx=x+this.cam;
  switch(this.id){
   case 0:case 4:
    if(hypot(wx-this.next.x,y-this.next.y)<109)this.walkTo(this.next.x,this.next.y,this.id===0?"light":"");
    else this.walkTo(wx,y);
    break;
   case 1:this.vine();break;
   case 2:this.vault();break;
   case 3:{
    const m=this.mirror;
    if(y>490&&!this.shade.frozen)this.walkTo(m[1].x,990-m[1].y,"reflect");
    else if(this.shade.frozen&&hypot(x-m[0].x,y-m[0].y)<90)this.reflect();
    else this.walkTo(x,y);break;
   }
   case 5:
    for(let i=0;i<4;i++)if(hypot(x-rungs[i].x,y-rungs[i].y)<86)this.chime(i);
  }
 }
 swing(h){
  const m=this.jump,p=this.p;if(!m)return;
  const u=(m.age+=h)/m.total;
  if(m.release){
   const k=min(1,u);
   p.x=m.x+(m.tx-m.x)*k;
   p.y=m.y+(m.ty-m.y)*k-sin(k*PI)*(this.id===1?38:102);
   p.air=k;
   if(u>=1){
    this.jump=null;p.air=0;
    if(this.id===2&&!m.safe){this.mistake("岩浆升高了。等石面转蓝再起跳。");return;}
    this.passed();
   }
  }else{
   if(u>1.14){this.mistake("错过了落点，金环合拢时松手。");return;}
   const k=(1-cos(PI*u))*.5;
   p.x=m.x+(m.tx-m.x)*k;
   p.y=m.y+(m.ty-m.y)*k+sin(k*PI)*53-103*min(1,u*5);
   p.air=.15+.19*sin(k*PI);
  }
  p.phase=(p.phase+2*h)%1;
 }
 steer(h){
  const {p,keys:k,target:a,id}=this;
  const dry=id===4,mirror=id===3;
  let dx=+!!(k.KeyD||k.ArrowRight)-+!!(k.KeyA||k.ArrowLeft);
  let dy=+!!(k.KeyS||k.ArrowDown)-+!!(k.KeyW||k.ArrowUp);
  const d=hypot(dx,dy);
  if(d){dx/=d;dy/=d;}
  let arrived=false;
  if(a&&!d){
   const r=length(p,a);
   if(r<8)arrived=true;
   else{dx=(a.x-p.x)/r;dy=(a.y-p.y)/r;}
  }
  const speed=this.slide?676:dry?254:mirror?319:288;
  const drift=!id&&!a&&d?48*sin(this.t*2.4):0;
  p.x=clamp(p.x+h*speed*dx,94,mirror?1346:this.nodes[this.goal].x+66);
  p.y=clamp(p.y+h*(dy*speed+drift),mirror?284:dry?352:406,mirror?461:683);
  p.face=dx<-.01?-1:dx>.01?1:p.face;
  p.run=hypot(dx,dy);p.phase=(p.phase+p.run*h*speed/131)%1;
  this.actor.dx=dx;this.actor.dy=dy;
  if(mirror&&!this.shade.frozen){this.shade.x=p.x;this.shade.y=990-p.y;}
  if(dry&&!this.done){
   this.wind=(this.wind+h)%4.86;
   const close=length(p,this.next)<66;
   if(close)this.passed();
   this.shelter=length(p,this.now)<79;
   if(this.danger&&!this.shelter)this.mistake("风沙卷起。停在石碑光圈里等风过去。");
  }
  if(arrived){
   this.target=null;
   if(a.action==="light")this.moor();
   if(a.action==="reflect")this.bind();
   if(a.action==="join")this.reflect();
   if(a.action==="collect")this.collect();
  }
 }
 step(h){
  if(this.ended)return;
  this.t+=h;
  this.kick=max(0,this.kick-h);this.frost=max(0,this.frost-h);this.slide=max(0,this.slide-h);
  this.cool=max(0,this.cool-h);this.messageTime=max(0,this.messageTime-h);
  this.pulse=max(0,this.pulse-h);
  for(const q of this.particles)if(q.age>0){
   q.age-=h;q.x+=h*q.vx;q.y+=h*q.vy;q.vy+=h*199;
  }
  if(this.pickup){
   if((this.pickup-=h)<=0){this.ended=true;this.api.finish(true);}
   return;
  }
  if(this.fall){
   if((this.fall-=h)<=0)this.restore();
   return;
  }
  if(this.id===5&&!this.done){
   if(this.echo>0){
    const n=this.lit;
    this.echo=max(0,this.echo-h);
    if(this.lit!==n&&this.lit!==-1)this.sound("bellCall");
   }else if(!this.kick&&this.answer===this.sequence.length)this.passed();
  }else if(this.id===1||this.id===2)this.swing(h);
  else if(!this.done||this.id!==5)this.steer(h);
  this.cam+=(this.desiredCamera()-this.cam)*(1-Math.exp(-9*h));
 }
 draw(c){paintPath240(c,this);}
}
const center={x:720,y:501};
