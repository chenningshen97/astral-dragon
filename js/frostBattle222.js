// The four seals and the attack masks live in the same projected space as
// the articulated dragon. No story HP, consumables or mount choice is lost.
import {masteryState,masteryCredit,masteryGain} from "./mastery230.js";
import {winterKit,winterDamage,wardHit,mayHunt,reach230,pace230} from "./winterCombat230.js";
import {resetTravel,stepTravel} from "./motion.js";
import {mount219,rideAction220,stepRide219,bondRide221} from "./ride219.js";
import {rollGear,addGearToBag} from "./gear.js";
import {award} from "./isles220.js";
export const difficulties=["普通","困难","梦魇"];
export const spirits=["青龙","白虎","朱雀","玄武"];
export const gifts=["御风","突袭","融冰","冰桥"];
export const stages=["","破冰封","逐霜翼","霜月蚀"];
export const health=160;
const {PI,cos,sin,abs,min,max,hypot,round}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const number=n=>Number.isSafeInteger(n)&&n>0?min(9999999,n):0;
const none=()=>{};
export function frostState(raw){
 const wins=number(raw?.wins);
 return {wins,eggs:number(raw?.eggs),difficulty:min(2,number(raw?.difficulty)),
  wings:!!wins&&raw.wings!==false,saddle:!!wins&&raw.saddle!==false,
  best:[0,1,2].map(i=>wins?number(raw.best?.[i]):0)};
}
const seal=(name,hp)=>({name,x:0,y:0,hp,max:hp,flash:0,fall:0});
function approach(w,n){
 const hp=v=>round(v*w.kit.hardness*(1+.36*w.difficulty));
 w.phase=n;w.age=0;w.shift=0;w.sealTime=0;w.charge=null;w.guard=1.24;
 if(n>1)w.life=min(w.kit.max,w.life+round(w.kit.max*(n===2?22:18)/health));
 w.counter=0;w.freeze=w.slash=w.dash=w.roll=w.k=w.j=0;
 w.pattern=0;w.next=1.19;w.hazard=null;w.rage=0;
 w.current=w.bridge=w.burn=0;w.aim=null;
 for(const h of w.gale)h.age=-1;
 w.targets=n===1?[seal("冰冠",hp(680)),seal("左翼",hp(530)),seal("右翼",hp(530)),seal("尾刃",hp(545))]:
   [seal(n===2?"霜翼心":"龙心",hp(n===2?2370:3370))];
 w.max=0;for(const a of w.targets)w.max+=a.max;w.hp=w.max;
 const p=w.p;p.x=768;p.y=n===2?655:602;p.attack=p.dash=p.cast=0;
 resetTravel(p);stepRide219(w.saddle,p,0,w.ride);
 placeFrost(w);target(w);
}
export function makeFrost(ride=0,difficulty=0,sound=none,save=null,practice=false){
 const w={ride:min(3,number(ride)),difficulty:min(2,number(difficulty)),save,sound,
  p:{x:0,y:0,face:1,drawn:1,ars:{weapon:0},combo:0,attack:0,cast:0,dash:0,buff:0},
  saddle:mount219(),life:health,t:0,elapsed:0,state:"battle",resolved:false,lost:"",
  practice:practice||!mayHunt(save),link:0,pact:0,counter:0,counters:0,mastered:0,
  hits:0,finish:0,shake:0,hurt:0,swap:0,seed:601,ix:0,
  pool:Array.from({length:156},()=>({life:0})),
  gale:Array.from({length:4},()=>({age:-1})),wind:0,targets:[]};
 w.kit=winterKit(save,w.p,health);w.life=w.kit.hp;
 approach(w,1);if(save)bondRide221(w.saddle,save);
 return w;
}
export function swapFrost(w){
 if(w.swap||w.shift||w.finish||w.state!=="battle"||w.charge)return false;
 w.ride=(w.ride+1)%4;w.swap=.42;
 stepRide219(w.saddle,w.p,0,w.ride);
 if(w.save)bondRide221(w.saddle,w.save);
 w.sound("bellStep");splash(w,w.p.x,w.p.y,24,w.ride+1);return true;
}
export function placeFrost(w){
 const air=w.phase===2,final=w.phase===3,t=w.age-w.sealTime;
 const a=w.scale=air?.76+.045*cos(t*.75):final?1.08:.99;
 const x=w.x=768+sin(t*(air?.82:.57))*(air?293:63);
 const y=w.y=(air?298:final?334:373)+sin(t*(air?3.3:1.83))*(air?31:13);
 w.beat=sin(w.age*(air?4.62:2.37));
 w.swing=.1*sin(w.age*2)+(w.hazard?.kind==="tail"?sin(w.hazard.age*PI/w.hazard.lead)*.25:0);
 w.cx=768+sin(t*.52)*117;w.cy=470+cos(.73*t)*63;
 w.radius=max(152,540-w.age*(11+w.difficulty*2));
 const q=w.targets;
 if(w.phase===1){
  q[0].x=x+92*a;q[0].y=y-172*a;
  for(let i=1;i<=2;i++){
   q[i].x=x+(i===1?-1:1)*357*a;
   q[i].y=y-(62+w.beat*38)*a;
  }
  q[3].x=x+a*(449*cos(w.swing)-154*sin(w.swing));
  q[3].y=y+a*(449*sin(w.swing)+154*cos(w.swing));
 }else{q[0].x=x;q[0].y=y+71*a;}
}
function splash(w,x,y,n,color){
 for(let i=0;i<n;i++){
  const g=w.pool[w.ix++%w.pool.length],f=(w.seed=Math.imul(16807,w.seed)>>>0)/4294967296;
  const a=2*PI*(i+f)/n,speed=(n>14?452:202)*(.56+f);
  g.life=g.max=(n>14?.38:.23)+f*.17;g.hue=color;g.x=x;g.y=y;
  g.dx=speed*cos(a);g.dy=speed*sin(a);
 }
}
function target(w){
 let r=Infinity;
 for(const q of w.targets){
  const d=hypot(w.p.x-q.x,w.p.y-q.y);
  if(d<r&&(q.hp||!w.hp)){r=d;w.aim=q;}
 }
 w.distance=r;w.range=(w.phase===2?505+(w.current?314:0):235)+(reach230[w.p.ars.weapon]-173)*(w.phase===2?.66:1);
}
// K is shared by all four beasts so swapping never cancels a cooldown.
function arm(w,skill){
 const p=w.p,q=w.aim,air=w.phase===2;
 if(skill){
  w.k=4.6*w.kit.cool;w.special=w.ride;w.glint=.76;
  w.unison=w.link>=100;if(w.unison){w.link=0;w.pact=1.24;}
  w.gx=p.x;w.gy=p.y;w.seekX=q.x;w.seekY=q.y;
  switch(w.ride){
   case 0:w.current=w.unison?4.6:3.1;w.guard=1.09;break; // lift, crosswinds and flight range
   case 1:{
    const f=min(.8,335/max(1,w.distance));
    p.x+=(q.x-p.x)*f;p.y+=(q.y-p.y)*f;w.guard=.51;
    break;
   }
   case 2:w.freeze=0;w.burn=3.2;w.life=min(w.kit.max,w.life+round(w.kit.max*(14/health+(w.unison?.12:0))));break;
   case 3:w.bridge=4.15;w.guard=w.unison?2.48:1.08;w.bx=p.x;w.by=p.y;w.ex=q.x;w.ey=q.y;break;
  }
  target(w);
  splash(w,p.x,p.y,20,w.ride+1);w.sound("bellCall");
 }else if(w.distance>w.range)return;
 w.charge=q;w.strong=skill;w.j=skill?.34:(air?.215:.25)*pace230[p.ars.weapon]/.285;
 w.delay=skill?.16:w.j*(air?.46:.3);w.windup=w.delay;
 p.face=q.x>=p.x?1:-1;p.combo=skill?4:(p.combo+1)%4;
 p.attack=p.total=skill?.47:w.j;
 if(air)rideAction220(w.saddle,skill?"skill":"attack",q.x-p.x,q.y-p.y);
}
const special=[187,274,180,141];
function hit(w){
 const q=w.charge,p=w.p,skill=w.strong,air=w.phase===2;
 w.charge=null;
 if(!q.hp||hypot(q.x-p.x,q.y-p.y)>w.range+(skill?178:58))return;
 const base=skill?special[w.ride]*(w.unison&&w.ride===1?1.45:1):air?41:48;
 const v=base*(1+(air?w.saddle.strength:0)+(w.current&&air?.25:0)+(w.burn?.15:0));
 w.riposte=!skill&&w.counter>0;
 const n=min(q.hp,winterDamage(w.save,w.kit,p.ars.weapon,w.ride,v,q,w.distance,skill,w.riposte,w.life));
 if(w.riposte){w.counter=0;w.counters++;}
 if(!skill){
  w.link=min(100,w.link+round(16*pace230[p.ars.weapon]/.285*w.kit.energy*masteryGain(w.save,p.ars.weapon)));
  if(!w.practice&&masteryCredit(w.save,p.ars.weapon))w.mastered=1.5;
 }
 q.hp-=n;w.hp-=n;q.flash=.14;w.shake=skill?.11:.034;
 w.tx=q.x;w.ty=q.y;w.fx=p.x;w.fy=p.y;w.large=skill||w.riposte;w.lastDamage=n;w.popup=.39;w.slash=w.large?.32:.19;
 splash(w,q.x,q.y,skill?19:9,skill?w.ride+1:0);
 if(q.hp){w.sound(skill?"steel219":"ring219");return;}
 w.sound("break219");w.shake=.21;splash(w,q.x,q.y,39,3);
 if(w.hp){target(w);return;}
 w.hazard=null;
 for(const g of w.gale)g.age=-1;
 if(w.phase===3)w.sound("bellCall");else w.shift=1.05;
}

const patterns=[[],["beam","ice","tail","ice","beam","tail"],["meteor","gale","meteor","beam","gale"],["ice","tail","beam","meteor","ice"]];
function telegraph(w){
 const s=w.phase,d=w.difficulty,q=w.targets,p=w.p,list=patterns[s];
 let kind=list[w.pattern++%list.length];
 if(s===1&&(kind==="tail"&&!q[3].hp||kind==="beam"&&!q[0].hp))kind="ice";
 const beam=kind==="beam",sweep=kind==="tail",storm=kind==="gale";
 const x=beam||sweep?w.x:p.x,y=beam?w.y-96*w.scale:sweep?w.y+83:p.y;
 const lead=(beam?1.04:storm?1.16:.92)-d*.086-(s===3?.06:0);
 const dir=w.pattern%2?-1:1;
 const count=storm?2+d:kind==="ice"&&s===1?1+d+Number(!!q[1].hp)+Number(!!q[2].hp):3+d;
 const span=(beam?80:sweep?302:kind==="ice"?104:132)+d*8;
 w.hazard={kind,x,y,ox:p.x,oy:p.y,angle:Math.atan2(p.y-y,p.x-x),dir,age:0,count,lead,span};
 w.next=w.age+lead+(s===1?1.12:s===2?.98:.82)-.14*d;w.sound("heart219");
}
export function fallX(h,i){return h.x+(i===0?0:((i+1)>>1)*245*(i%2?-1:1));}
export function fallY(h,i){return h.y+(!i?0:(i%2?-1:1)*h.dir*83);}
export function frostDanger(h,x,y){
 if(h.kind==="gale")return false;
 const dx=x-h.x,dy=y-h.y;
 if(h.kind==="tail")return abs(hypot(dx,dy)-h.span)<103;
 if(h.kind==="beam"){
  const front=dx*cos(h.angle)+dy*sin(h.angle);
  return front>=0&&abs(dy*cos(h.angle)-dx*sin(h.angle))<h.span+front*.105;
 }
 for(let i=0;i<h.count;i++)if(hypot(x-fallX(h,i),y-fallY(h,i))<h.span)return true;
 return false;
}
export function iceBridge(w,x,y){
 if(!w.bridge)return false;
 const dx=w.ex-w.bx,dy=w.ey-w.by;
 const v=clamp(((x-w.bx)*dx+(y-w.by)*dy)/max(1,dx*dx+dy*dy),0,1);
 return hypot(x-w.bx-dx*v,y-w.by-dy*v)<94;
}
function hurt(w,n,frost=false){
 if(w.guard||w.state!=="battle")return;
 const p=w.p;
 n=wardHit(w.kit,n);
 if(w.life<=n&&!w.aided&&w.save?.snow222?.companion){
  w.aided=true;w.aid=2.65;w.guard=2.6;w.life=max(round(w.kit.max*.29),w.life);
  splash(w,p.x,p.y,46,2);w.sound("bellCall");return;
 }
 w.life=max(0,w.life-n);w.hits++;w.hurt=.28;w.shake=.17;w.guard=.59;
 if(frost&&!w.burn&&!iceBridge(w,p.x,p.y))w.freeze=1.6;
 splash(w,p.x,p.y,18,3);w.sound("break219");
 if(!w.life){w.lost="护心鳞破碎";w.state="lost";}
}
export function galeX(h,i){return clamp(h.x+(i-(h.count-1)/2)*305,70,1466);}
function hazards(w,h){
 const p=w.p,d=w.difficulty;
 if(w.phase===3){
  w.rage=w.radius<=153?w.rage+h:0;
  w.outside=hypot(p.x-w.cx,p.y-w.cy)>w.radius&&!iceBridge(w,p.x,p.y);
  if(w.outside&&!w.burn)hurt(w,9+d*3,true);
  if(w.rage>13){w.lost="霜月陨落";w.state="lost";return;}
 }
 for(const a of w.gale)if(a.age>=0){
  a.age+=h;a.y+=h*268*a.dir;a.x=a.ox+57*sin(a.age*4.25);
  if(!w.current&&hypot(a.x-p.x,a.y-p.y)<97)hurt(w,23+7*d);
  if(a.age>2.55)a.age=-1;
 }
 if(w.age>=w.next&&!w.hazard)telegraph(w);
 const z=w.hazard;
 if(!z)return;
 const old=z.age;z.age+=h;
 if(z.age>z.lead+.38){w.hazard=null;return;}
 if(old<z.lead&&z.age>=z.lead){
  if(z.kind==="gale"){
   for(let i=0;i<z.count;i++){
    const a=w.gale[i];
    a.age=0;a.x=a.ox=galeX(z,i);a.dir=z.dir;a.y=z.dir===1?127:788;
   }
  }
  w.shake=.11;w.sound(z.kind==="beam"?"surf219":"bossPhase2");
  splash(w,z.ox,z.oy,19,0);
 }
 if(z.age>=z.lead&&z.age<z.lead+.18&&frostDanger(z,p.x,p.y)){
   if(w.burn&&(z.kind==="ice"||z.kind==="meteor"))return;
   hurt(w,(z.kind==="beam"?33:23)+8*d,z.kind!=="tail");
 }
}
const timers=["popup","pact","counter","mastered","j","k","roll","dash","swap","hurt","guard","shake","slash","current","bridge","burn","freeze","glint","aid"];
export function stepFrost(w,k,h){
 if(w.state!=="battle")return;
 w.t+=h;const p=w.p;p.starAngle=w.t*1.44;
 for(const a of timers)if(w[a])w[a]=max(0,w[a]-h);
 p.attack=max(0,p.attack-h);p.dash=max(0,p.dash-h);
 for(const q of w.targets){
  q.flash=max(0,q.flash-h);
  if(!q.hp)q.fall=min(1,q.fall+h*1.74);
 }
 for(const g of w.pool)if(g.life>0){
  g.life-=h;g.x+=h*g.dx;g.y+=h*g.dy;g.dy+=h*275;
 }
 if(w.finish){
  const old=w.finish;w.finish+=h;
  if(old<.61&&w.finish>=.61){
   w.shake=.25;w.sound("break219");splash(w,w.x,w.y+85,96,0);
   p.attack=p.total=.49;p.combo=4;
  }
  if(w.finish>=1.65)w.state="won";
  return;
 }
 if(w.shift){
  w.shift=max(0,w.shift-h);
  if(!w.shift){approach(w,w.phase+1);w.sound("bossPhase2");}
  return;
 }
 w.elapsed+=h;w.age+=h;
 if(w.hazard?.kind==="beam"||w.hazard?.kind==="tail"||!w.hp)w.sealTime+=h;
 placeFrost(w);
 let x=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft));
 let y=Number(!!(k.KeyS||k.ArrowDown))-Number(!!(k.KeyW||k.ArrowUp));
 const d=hypot(x,y),air=w.phase===2;
 if(d){x/=d;y/=d;}
 if(k.Space&&!w.dash){
  const z=w.hazard;
  if(z&&!z.parried&&z.lead>=z.age&&z.lead-z.age<.185&&frostDanger(z,p.x,p.y)){
   z.parried=true;w.counter=1.56;w.guard=max(w.guard,.44);
   splash(w,p.x,p.y,23,w.ride+1);w.sound("ring219");
  }
  w.dash=1.09*w.kit.dash;w.roll=.178;w.guard=max(.345,w.guard);
  w.rx=d?x:p.face;w.ry=y;p.dash=w.roll;w.charge=null;
  if(air)rideAction220(w.saddle,"dash",w.rx,w.ry);
  w.sound("bellStep");
 }
 const speed=(air?377*(1+w.saddle.swiftness):355)*(k.ShiftLeft||k.ShiftRight?1.29:1)*(w.current?1.32:1)*(w.freeze?.56:1)*w.kit.speed;
 const ox=p.x,oy=p.y;
 p.x=clamp(ox+(w.roll?w.rx*1165:x*speed)*h,114,1422);
 p.y=clamp(oy+(w.roll?w.ry*1165:y*speed)*h,182,715);
 stepTravel(p,p.x-ox,p.y-oy,h,speed,1);
 stepRide219(w.saddle,p,h,w.ride,true);target(w);
 if(!w.hp){
  if(k.KeyR&&w.distance<=254){w.finish=h;w.sound("bellCall");}
  return;
 }
 if(!w.roll){
  if(!w.charge){
   if(k.KeyK&&!w.k)arm(w,true);
   else if(k.KeyJ&&!w.j)arm(w,false);
  }
  if(w.charge&&(w.delay-=h)<=0)hit(w);
 }
 if(w.hp)hazards(w,h);
}
export function frostPrize(s,w,rng=Math.random){
 if(w.save!==s||w.resolved||w.state!=="won"||w.phase!==3||w.hp!==0||w.finish<1.65)return "";
 w.resolved=true;
 const a=s.frost222,d=w.difficulty,first=!a.wins,seconds=max(1,round(100*w.elapsed));
 if(w.practice||!mayHunt(s)){
  const m=s.mastery230??=masteryState();
  m.trials=min(999999,m.trials+1);m.best[d]=min(seconds,m.best[d]||seconds);
  return "练习完成 · 不消耗首胜，不推进主线或发放战利品。";
 }
 const tokens=(first?30:9)+d*11,ore=18+12*d;
 a.wins++;a.best[d]=min(seconds,a.best[d]||seconds);
 award(s,tokens);s.ore+=ore;
 let msg="云羽 +"+tokens+" · 星矿 +"+ore;
 if(first||rng()<.08+d*.13){
  const blade=rollGear(s,{slot:"weapon",name:"霜月神裁",rarity:6,forceSet:true,set:"starfrost",vfxStyle:"frost",rng});
  const added=addGearToBag(s,blade);
  msg+="　/　太古 · 霜月神裁已入"+(added.status==="mailbox"?"信箱":"行囊");
 }
 if(first||rng()<.12+d*.19){a.eggs++;msg+="　/　月冰龙蛋 × 1 · 前往孵化室";}
 if(first){a.wings=true;a.saddle=true;msg+="　/　冰晶龙翼与霜龙鞍饰已穿戴";}
 return msg;
}
