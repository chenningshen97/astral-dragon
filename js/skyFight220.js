import {rideAction220} from "./ride219.js";
import {rank220} from "./stars220.js";
import {advance,finishEvent,award,rites} from "./isles220.js";
const {cos,sin,max,min,hypot,random,PI}=Math;
export function airFrame(){
 return {foes:[],bolts:Array.from({length:42},()=>({life:0})),spark:Array.from({length:110},()=>({life:0})),
  slot:0,pin:0,hp:100,shield:0,immune:0,shake:0,boost:0,danger:0,slash:0,dive:0,skill:0,wait:0,
  pending:"",dx:0,dy:0,warning:0,x:0,y:0,circle:0,hurt:0,race:0,run:0,lock:0};
}
export function cloudFoe(f,x,y,id,job="patrol"){
 const maxHp=job==="thunder"?185:94;
 f.foes.push({x,y,bx:x,by:y,n:id,job,ward:job==="thunder"?1:0,bare:0,gleam:0,hp:maxHp,maxHp,hit:0,clock:1+id*.33,mark:0,angle:0,freeze:0});
}
export function burst220(f,x,y,id,n=8){
 for(let i=0;i<n;i++){
  const a=f.spark[f.pin++%f.spark.length],angle=random()*PI*2,r=22+random()*175;
  a.x=x;a.y=y;a.id=id;a.vx=cos(angle)*r;a.vy=sin(angle)*r;
  a.life=a.duration=.24+random()*.37;a.r=1+random()*3;
 }
}
export function nearest220(w,range=900){
 let foe=null;
 for(const o of w.f.foes)if(o.hp>0){
  const d=hypot(o.x-w.p.x,o.y-w.p.y);
  if(d<range){range=d;foe=o;}
 }
 return foe;
}
export function command220(w,kind){
 const {p,f,mount:m}=w,id=m.id;
 if(f.pending||f.lock>0||id<0||f[kind]>0)return false;
 let dx=w.ax,dy=w.ay;
 const a=nearest220(w,720);
 if(a&&(kind!=="boost"||!dx&&!dy)){
  dx=a.x-p.x;dy=a.y-p.y;
 }
 if(!dx&&!dy)dx=p.face||1;
 const d=hypot(dx,dy);f.dx=dx/d;f.dy=dy/d;
 const k=kind==="boost"?"dash":kind==="slash"?"attack":kind;
 if(!rideAction220(m,k,f.dx,f.dy))return false;
 if(kind==="boost"){
  f.boost=1.18;f.immune=.28;f.run=.22;f.lock=.17;
  if(id===1)w.jump=.47;
  burst220(f,p.x,p.y-58,id);w.sound("bellStep");return true;
 }
 f[kind]=kind==="slash"?.32:kind==="skill"?4.8:1.85;
 f.pending=kind;f.wait=kind==="slash"?.075:kind==="skill"?.18:.32;
 f.lock=f.wait+(kind==="slash"?.08:.18);
 if(kind==="dive"){f.immune=.48;f.run=.25;}
 if(kind==="skill")w.say(rites[id]);
 return true;
}
function fire(f,x,y,theta,speed,id,damage,lifetime,bad=false){
 const b=f.bolts[f.slot++%f.bolts.length];
 b.x=x;b.y=y;b.vx=speed*cos(theta);b.vy=speed*sin(theta);b.angle=theta;
 b.life=lifetime;b.id=id;b.damage=damage;b.bad=bad;b.age=0;
}
function hit(w,o,value,id,dive=false){
 if(o.hp<=0)return;
 const {f,a,s}=w;
 if(o.ward){
  if(!dive&&hypot(o.x-w.p.x,o.y-w.p.y)>245){
   o.gleam=.22;
   if(!f.explain){w.say("雷羽挡住远射，靠近金圈或用 L 俯冲破盾");f.explain=true;}
   return;
  }
  o.ward=0;o.bare=5.2;o.freeze=max(o.freeze,.44);o.mark=0;o.clock=1;
  burst220(f,o.x,o.y-63,0,15);w.sound("bellStep");
 }
 const power=1+rank220(s,3)*.04+(w.mount?.strength||0);
 o.hp=max(0,o.hp-Math.round(value*power));
 o.hit=.14;burst220(f,o.x,o.y-68,id,o.hp?6:14);
 f.shake=.09;
 if(o.hp)return;
 w.sound("bellBloom");award(s,1);
 if(o.job==="thunder"&&a.open===3){
  a.birds++;
  w.say(advance(s,3)?"乌云散去，星鲸出现在北方　·　云羽 +5":"击落雷鸦　"+a.birds+" / 3");
 }else if(o.job==="raid"&&f.foes.every(v=>v.job!=="raid"||!v.hp)){
  w.say(finishEvent(s,2));
 }else w.say("平息乱流　·　云羽 +1");
 w.save();
}
function release(w){
 const {p,f,mount}=w,k=f.pending,id=mount.id,angle=Math.atan2(f.dy,f.dx);
 f.pending="";w.sound(k==="slash"?"bellStep":"bellBloom");
 if(k==="slash"){fire(f,p.x,p.y,angle,940,id,30,.82);return;}
 f.circle=.52;f.ix=p.x;f.iy=p.y;f.col=id;
 const drop=k==="dive";
 f.radius=drop?202:[248,330,340,375][id];
 burst220(f,p.x,p.y-40,id,16);
 if(id===3&&!drop){f.shield=2.8;f.hp=min(100,f.hp+22);}
 for(const o of f.foes){
  if(!o.hp||hypot(o.x-p.x,o.y-p.y)>f.radius)continue;
  hit(w,o,drop?68:[51,100,50,65][id],id,drop);
  if(id===1&&!drop)o.freeze=1.35;
 }
 if(drop||id===3)return;
 if(id===0){
  for(let n=-1;n<=1;n++)fire(f,p.x,p.y,angle+n*.13,900,id,70,.83);
 }else if(id===2){
  for(let n=0;n<12;n++)fire(f,p.x,p.y,angle+n*PI/6,610,id,58,1);
 }else fire(f,p.x,p.y,angle,1200,id,61,.3);
}
function damage(w,hp){
 const f=w.f;
 if(f.immune>0||f.shield>0)return;
 f.hp-=hp;f.hurt=.32;f.immune=.76;f.shake=.18;burst220(f,w.p.x,w.p.y-40,4,12);
 if(f.hp<=0){
  w.enter(w.air?w.a.room:Math.max(0,w.a.room-1));
  w.say("风帆破损，已在安全处重新整备。已击落的雷鸦不会重生。");
 }
}
const countdown=["immune","hurt","boost","dive","skill","slash","shake","shield","lock","run","circle"];
export function combat220(w,h){
 const {f,p,a,t}=w;
 for(const k of countdown)if(f[k]>0)f[k]=max(0,f[k]-h);
 if(f.pending&&(f.wait-=h)<=0)release(w);
 for(const s of f.spark)if(s.life>0){
  s.life-=h;s.x+=s.vx*h;s.y+=s.vy*h;s.vy+=120*h;
 }
 if(w.air&&w.d?.struck){
  damage(w,16);if(w.f!==f)return;
 }
 if(!w.vault&&!w.air&&a.room===3&&a.open===3){
  if((f.danger-=h)<=0){
   f.danger=2.45;f.warning=1.02;f.x=p.x;f.y=p.y;
  }
  if(f.warning>0&&(f.warning-=h)<=0){
   burst220(f,f.x,f.y,4,15);
   if(hypot(p.x-f.x,p.y-f.y)<100)damage(w,23);
   if(f!==w.f)return;
  }
 }
 for(const o of f.foes){
  if(o.hp<=0)continue;
  if(o.hit>0)o.hit-=h;
  if(o.gleam>0)o.gleam-=h;
  if(o.bare>0&&(o.bare-=h)<=0)o.ward=1;
  if(o.freeze>0){o.freeze-=h;continue;}
  const d=hypot(o.x-p.x,o.y-p.y);
  if(o.mark>0){
   if((o.mark-=h)<=0){
    if(o.job==="thunder"){
     for(let j=-1;j<=1;j++)fire(f,o.x,o.y,o.angle+.31*j,320,4,12,2.36,true);
    }else fire(f,o.x,o.y,o.angle,295,4,13,2.45,true);
    o.clock=2.3;
   }
  }else{
   o.x=o.bx+cos(t*.94+o.n)*85;o.y=o.by+sin(t*1.47+o.n)*58;
   if(d<660&&(o.clock-=h)<=0){o.angle=Math.atan2(p.y-o.y,p.x-o.x);o.mark=.68;}
  }
 }
 for(const b of f.bolts){
  if(b.life<=0)continue;
  b.x+=b.vx*h;b.y+=b.vy*h;b.life-=h;b.age+=h;
  if(b.bad){
   if(hypot(p.x-b.x,p.y-b.y)<40){b.life=0;damage(w,b.damage);if(f!==w.f)return;}
  }else{
   for(const o of f.foes){
    if(o.hp>0&&hypot(o.x-b.x,o.y-b.y)<58){b.life=0;hit(w,o,b.damage,b.id);break;}
   }
  }
 }
}
