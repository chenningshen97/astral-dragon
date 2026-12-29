// One projected arena. All target, warning and player coordinates denote their
// impact point, rather than the top-left of a sprite. Time is game time.
import {resetTravel,stepTravel} from "./motion.js";
import {mount219,rideAction220,stepRide219} from "./ride219.js";
import {rollGear,addGearToBag} from "./gear.js";
import {award} from "./isles220.js";
const {sin,cos,PI,abs,hypot,min,max}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const none=()=>{};
export const mounts=["青龙","白虎","朱雀","玄武"];
export const skills=["苍龙贯星","雪刃奔雷","流火千翎","玄溟护身"];
export const ranges=[0,456,176,268];
export const names=["","云海追逐","龙脊决战","天穹坠落"];
export const limit=32;
export const vitality=140;
export function wyrmState(raw){
 const valid=v=>Number.isSafeInteger(v)&&v>0?min(9999999,v):0;
 const wins=valid(raw?.wins);
 return {wins,best:wins?valid(raw.best):0,clean:wins&&raw.clean===true?true:false};
}
// Both rendering and collision detection use the projected star on the wing.
function placeWing(w,target,side){
 const t=w.age,scale=w.scale,beat=t*2.75+.12*side;
 target.fall=target.hp?0:min(1,(w.age-target.down)*1.86);
 const fall=target.fall;
 target.ax=w.x+side*151*scale;
 target.ay=w.y-28*scale;
 const a=target.turn=sin(beat)*.117+.082+.51*fall;
 target.sx=scale*(1.04+.045*cos(beat)-fall*.14);
 target.sy=scale*(.79-.126*sin(beat)-fall*.19);
 const dx=346*target.sx,dy=-186*target.sy;
 target.x=target.ax+side*(cos(a)*dx-sin(a)*dy);
 target.y=target.ay+sin(a)*dx+cos(a)*dy;
}
export function placeWyrm(w){
 // Lock translation from inhale through release. Wingbeats and the jaw
 // remain live, but the beam never drifts away from the red warning lane.
 const t=w.age-w.breath,s=w.phase;
 if(s===2){
  w.bank=sin(t*1.57)*.035;
  for(let i=0;i<3;i++){
   const o=w.targets[i],dx=(i-1)*385,dy=i===1?-115:111;
   o.x=768+cos(w.bank)*dx-sin(w.bank)*dy;
   o.y=432+sin(w.bank)*dx+cos(w.bank)*dy;
  }
  return;
 }
 w.x=768+(s===1?sin(t*.72)*124:sin(t*.97)*163);
 w.y=s===1?373+sin(t*2.77)*19:431+sin(t*1.51)*67;
 w.scale=s===1?.79+sin(t*1.1)*.017:.99+sin(.78*t)*.058;
 if(s===3){w.targets[0].x=w.x;w.targets[0].y=w.y;}
 for(let i=0;i<2;i++)placeWing(w,w.wings[i],i?1:-1);
}
function node(hp){return {hp,max:hp,x:0,y:0,flash:0,down:0,fall:0};}
function begin(w,s){
 w.phase=s;w.age=0;w.shift=0;w.wait=0;w.reserve=null;w.aim=null;
 w.hazard=null;w.pattern=0;w.next=1.35;w.breath=0;
 w.k=0;w.j=0;w.dash=0;w.roll=0;w.guard=1.15;
 w.life=min(vitality,w.life+24);
 const p=w.p;
 p.x=768;p.y=s===2?655:635;p.attack=p.cast=p.dash=0;
 resetTravel(p);
 if(s===1){
  w.wings=[node(892),node(892)];w.targets=w.wings;
 }else if(s===2){
  w.targets=[node(655),node(655),node(655)];
 }else{
  w.targets=[node(2610)];w.left=limit;
  for(const o of w.wings)o.down=-1;
 }
 w.max=0;for(const o of w.targets)w.max+=o.max;
 w.hp=w.max;placeWyrm(w);
 w.saddle.id=-1;stepRide219(w.saddle,p,0,w.ride);
}
export function makeHunt(ride=0,sound=none,bonus=0){
 const w={ride:Number.isInteger(ride)&&ride>=0&&ride<4?ride:0,sound,bonus:clamp(bonus,0,.36),
  p:{x:768,y:630,face:1,drawn:1,ars:{weapon:0},combo:0,attack:0,cast:0,dash:0,buff:0},saddle:mount219(),
  life:vitality,age:0,t:0,elapsed:0,hits:0,left:limit,shake:0,hurt:0,resolved:false,state:"battle",
  bank:0,finish:0,ix:0,seed:2147,pool:Array.from({length:148},()=>({life:0})),
  edge:0,slash:0,lost:""};
 begin(w,1);return w;
}
function starburst(w,x,y,n,hue=0){
 for(let j=0;j<n;j++){
  const spark=w.pool[w.ix++%w.pool.length];
  const f=(w.seed=Math.imul(16807,w.seed)>>>0)/4294967296;
  const a=(j+f)*PI*2/n,v=(n>16?490:235)*(.32+f);
  spark.life=spark.max=.21+.21*f+(n>16?.24:0);
  spark.x=x;spark.y=y;spark.dx=v*cos(a);spark.dy=v*sin(a);spark.hue=hue;
 }
}
function target(w){
 let d=1e9,best=null;
 for(const o of w.targets){
  if(o.hp<=0&&w.hp>0)continue;
  const r=hypot(w.p.x-o.x,w.p.y-o.y);
  if(r<d){best=o;d=r;}
 }
 w.distance=d;w.aim=best;
 return best;
}
function arm(w,skill){
 const t=target(w),p=w.p;
 if(!t||w.distance>ranges[w.phase]+(skill?82:0))return;
 w.reserve=t;w.heavy=skill;
 if(skill)w.k=3.4;else w.j=w.phase===1?.224:.25;
 const delay=skill?.18:w.phase===1?.105:.085;
 w.wait=delay;w.edge=delay;
 if(w.phase===1)rideAction220(w.saddle,skill?"skill":"attack",t.x-p.x,t.y-p.y);
 p.face=t.x>=p.x?1:-1;
 p.combo=skill?4:(p.combo+1)%4;
 p.total=p.attack=skill?.44:.235;
}
function impact(w){
 const t=w.reserve,p=w.p,s=w.phase,heavy=w.heavy;
 w.reserve=null;
 if(!t||t.hp===0||hypot(t.x-p.x,t.y-p.y)>ranges[s]+(heavy?130:50))return;
 const damage=heavy?(s===1?[174,183,157,118][w.ride]:176):s===1?37:44;
 if(heavy&&s===1&&w.ride===3)w.guard=1;
 const hit=min(t.hp,Math.round(damage*(1+w.bonus+(s===1?w.saddle.strength:0))));
 w.hp-=hit;t.hp-=hit;t.flash=.145;
 w.tx=t.x;w.ty=t.y;w.startX=p.x;w.startY=p.y;
 w.slash=heavy?.31:.19;w.large=heavy;
 w.shake=heavy?.095:.033;
 starburst(w,t.x,t.y,heavy?19:9,heavy?1:0);
 if(!t.hp){
  w.sound("break219");w.shake=.18;t.down=w.age;
  starburst(w,t.x,t.y,34,2);
  if(!w.hp){
   w.hazard=null;
   if(s<3)w.shift=1.08;
   else w.sound("bellCall");
  }
 }else w.sound(heavy?"steel219":"ring219");
}
const patterns=[null,["beam","storm","storm","beam"],["shock","storm","sweep"],["storm","beam","shock","sweep"]];
function warn(w){
 const s=w.phase,p=w.p;
 const pattern=patterns[s];
 const kind=pattern[w.pattern++%pattern.length];
 const x=kind==="beam"?w.x:kind==="shock"?w.aim?.x??p.x:p.x;
 const y=kind==="beam"?w.y-w.scale*139:kind==="shock"?w.aim?.y??p.y:p.y;
 const aim=Math.atan2(p.y-y,p.x-x),span=kind==="beam"?86:kind==="sweep"?102:kind==="shock"?230:126;
 const lead=(kind==="beam"?1.05:kind==="storm"?.84:.96)-(s===3?.08:0);
 w.hazard={kind,x,y,aim,span,lead,age:0,dir:w.pattern%2?1:-1};
 w.next=w.age+lead+(s===1?1.08:s===2?.89:.63);
 w.sound("heart219");
}
// Lane distance is evaluated in beam space. The core of a ring is safe.
// Rendering uses the same span, source and lock-in angle for every attack.
export function danger(h,x,y){
 const dx=x-h.x,dy=y-h.y;
 if(h.kind==="beam")return dx*cos(h.aim)+dy*sin(h.aim)>=0&&abs(dy*cos(h.aim)-dx*sin(h.aim))<h.span;
 if(h.kind==="sweep")return abs(dy-h.dir*dx*.27)<h.span;
 if(h.kind==="shock")return abs(hypot(dx,dy)-h.span)<98;
 for(let i=-1;i<=1;i++)if(hypot(dx-i*287,dy+i*65)<h.span)return true;
 return false;
}
function threat(w,dt){
 if(w.age>=w.next&&!w.hazard)warn(w);
 const h=w.hazard;
 if(!h)return;
 const p=w.p,old=h.age;
 h.age+=dt;
 if(h.age>=h.lead+.34){w.hazard=null;return;}
 if(old<h.lead&&h.age>=h.lead){
  w.sound(h.kind==="storm"?"bossPhase2":"surf219");w.shake=.113;
  starburst(w,h.x,h.y,16,2);
 }
 if(h.age>=h.lead&&h.age<h.lead+.19&&w.guard<=0&&danger(h,p.x,p.y)){
  w.life=max(0,w.life-(h.kind==="beam"?31:24));w.hits++;
  w.hurt=.33;w.guard=.52;w.shake=.205;
  starburst(w,p.x,p.y,13,2);w.sound("break219");
  if(w.life===0){w.state="lost";w.lost="护心鳞破碎";}
 }
}
const clocks=["j","k","hurt","shake","slash","guard","dash","roll"];
const acts=["attack","cast","dash"];
export function stepHunt(w,k,h){
 if(w.state!=="battle")return;
 w.t+=h;
 const p=w.p;
 for(const name of clocks)w[name]=max(0,w[name]-h);
 for(const name of acts)p[name]=max(0,p[name]-h);
 for(const a of w.pool)if(a.life>0){
  a.life-=h;a.x+=a.dx*h;a.y+=a.dy*h;a.dy+=247*h;
 }
 for(const o of w.targets)o.flash=max(0,o.flash-h);
 if(w.finish){
  const old=w.finish;
  w.finish+=h;
  if(old<.62&&w.finish>=.62){
   w.shake=.23;w.sound("break219");starburst(w,w.x,w.y,80,1);
   p.total=p.attack=.44;p.combo=4;
  }
  if(w.finish>=1.62)w.state="won";
  return;
 }
 if(w.shift>0){
  w.shift-=h;
  if(w.shift<=0){begin(w,w.phase+1);w.sound("bossPhase2");}
  return;
 }
 w.elapsed+=h;w.age+=h;
 if(w.phase===3&&(w.left=max(0,limit-w.age))===0){
  w.lost="坠入云海";w.state="lost";return;
 }
 if(w.hazard?.kind==="beam")w.breath+=h;
 placeWyrm(w);
 let x=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft));
 let y=Number(!!(k.KeyS||k.ArrowDown))-Number(!!(k.KeyW||k.ArrowUp));
 const d=hypot(x,y);
 if(d){x/=d;y/=d;}
 if(k.Space&&!w.dash){
  w.roll=.185;w.guard=.34;w.dash=1.15;
  w.rx=d?x:p.face;w.ry=y;p.dash=w.roll;
  w.reserve=null;
  if(w.phase===1)rideAction220(w.saddle,"dash",w.rx,w.ry);
  w.sound("bellStep");
 }
 const speed=(w.phase===1?363*(1+w.saddle.swiftness):348)*(k.ShiftLeft||k.ShiftRight?1.28:1);
 const ox=p.x,oy=p.y,back=w.phase===2;
 const push=back?-132*sin(w.bank*33):0;
 p.x=clamp(ox+(w.roll?w.rx*1185:x*speed+push)*h,back?214:124,back?1322:1412);
 p.y=clamp(oy+(w.roll?w.ry*1185:y*speed)*h,back?251:228,728);
 stepTravel(p,p.x-ox,p.y-oy,h,speed,1);
 if(w.phase===1)stepRide219(w.saddle,p,h,w.ride,true);
 target(w);
 if(!w.hp){
  if(k.KeyR&&w.distance<=235){w.finish=h;w.ox=p.x;w.oy=p.y;w.sound("bellCall");}
  return;
 }
 if(!w.roll){
  if(!w.reserve){
   if(k.KeyK&&!w.k)arm(w,true);
   else if(k.KeyJ&&!w.j)arm(w,false);
  }
  if(w.reserve&&(w.wait-=h)<=0)impact(w);
 }
 if(!w.shift&&w.hp)threat(w,h);
}
export function huntPrize(s,w,egg,rng=Math.random){
 if(w.state!=="won"||w.resolved||w.phase!==3||w.hp!==0||w.finish<1.62)return "";
 w.resolved=true;
 const a=s.wyrm221,first=!a.wins,seconds=Math.round(w.elapsed*100),tokens=first?32:8;
 a.wins++;a.best=a.best?min(a.best,seconds):seconds;
 if(!w.hits)a.clean=true;
 award(s,tokens);s.ore+=18;
 let msg=(first?"首胜　":"")+"云羽 +"+tokens+" · 星矿 +18";
 if(first||rng()<.12){
  const blade=rollGear(s,{slot:"weapon",name:"噬星龙牙",rarity:6,forceSet:true,set:"bellheart",vfxStyle:"flame",rng});
  blade.special="star";
  const added=addGearToBag(s,blade);
  msg+="　/　太古 · 噬星龙牙已入"+(added.status==="mailbox"?"信箱":"行囊");
 }
 if(first||rng()<.22)msg+="　/　"+egg(s,0,3);
 return msg;
}
