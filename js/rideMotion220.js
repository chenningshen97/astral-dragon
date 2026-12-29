// Time lives on the existing fixed simulation clock. The 2-D reins and
// tail lag have separate springs; neither affects steering, travel or saves.
const {max,min,exp,sin,cos,PI,atan2,hypot}=Math,TAU=PI*2;
const clamp=(x,a,b)=>max(a,min(x,b));
// Time to release, recovery time. The caller owns collisions and cooldowns.
const strokes=Object.freeze({dash:[0,.31],dive:[.32,.34],attack:[.075,.25],skill:[.18,.44]});
export function saddle220(){
 const a={};
 resetSaddle220(a,1);
 return a;
}
export function resetSaddle220(a,face){
 a.lastX=a.aimX=face;
 a.lastY=a.aimY=0;
 a.kind="";a.age=a.charge=a.flash=a.thrust=a.dive=a.dash=0;
 a.turn=a.lag=a.tail=a.tailV=a.reins=a.reinsV=a.roll=a.rollV=a.brake=0;
 a.jump=a.impact=a.speed=a.flightBeat=a.tailBeat=a.turnKick=a.groundSpeed=0;
 a.face=face;a.facing=0;
 a.heave=a.heaveV=a.silk=a.silkV=a.body=a.bodyV=a.flutter=a.weight=a.weightV=a.recovery=0;
}
export function rideAction220(m,kind,dx=0,dy=0){
 if(!m||m.id<0||!Object.hasOwn(strokes,kind))return false;
 const a=m.saddle,dist=hypot(dx,dy);
 a.age=a.charge=a.flash=a.thrust=a.dash=a.dive=0;a.kind=kind;
 const aimed=Number.isFinite(dist)&&dist>.0001;
 a.aimX=aimed?dx/dist:a.lastX;a.aimY=aimed?dy/dist:a.lastY;
 a.facing=Math.abs(a.aimY)>Math.abs(a.aimX)?Math.sign(a.aimY):0;
 a.face=a.facing?m.face:(a.aimX<0?-1:1);
 if(kind==="dash")a.dash=1;
 return true;
}
// Critically damped response integrated analytically. No allocations or
// overshoot even when entering a new room and snapping a pose with dt = 0.
function chase(a,key,vel,dest,h,w){
 const decay=exp(-h*w),diff=a[key]-dest,b=a[vel]+w*diff;
 a[key]=dest+(diff+h*b)*decay;a[vel]=(a[vel]-h*w*b)*decay;
}
function strike(a,h){
 const k=a.kind;
 if(!k)return;
 const timing=strokes[k],prep=timing[0],recover=timing[1];
 a.age+=h;
 const after=a.age-prep;
 if(after>=recover){
  a.kind="";a.thrust=a.charge=a.flash=a.dash=a.dive=0;return;
 }
 if(k==="dash"){
   a.dash=1-(after/recover)**3;
   return;
 }
 if(k==="dive"){
   a.dive=after<0?sin(PI*a.age/prep):0;
   if(after>=0&&after<h)a.impact=1;
 }
 // Anticipation peaks shortly before release. The shoulder follows through
 // for 65 ms and settles more slowly than the light on the leading edge.
 const v=clamp(after/recover,0,1);
 a.charge=after<0?sin(PI*a.age/prep)**.8:0;
 a.flash=after<0?0:(1-v)**2;
 a.thrust=after<0?0:sin(PI*v**.55)*(1-v);
}
export function stepSaddle220(m,dx,dy,d,h){
 const a=m.saddle;
 if(h<=0)return;
 const raw=clamp(d/(h*450),0,1.32);
 a.turnKick*=exp(-12*h);
 a.brake*=exp(-6*h);
 a.impact*=exp(-9*h);
 if(a.jump>0&&m.jump===0){a.impact=1;a.recovery=1;}
 a.recovery*=exp(-5.3*h);
 a.jump=m.jump;
 if(d>.012){
  const u=dx/d,v=dy/d;
  const chord=a.lastX*v-a.lastY*u,dot=a.lastX*u+a.lastY*v;
  if(a.speed>.1&&dot<.995){
    const angle=atan2(chord,dot);
    a.turnKick=clamp(a.turnKick+angle*1.3,-1.75,1.75);
  }
  a.lastX=u;a.lastY=v;
 }
 if(a.groundSpeed>.55&&raw<a.groundSpeed*.55&&!m.jump)a.brake=1;
 a.groundSpeed=raw;
 a.speed+=(raw-a.speed)*(1-exp(-13*h));
 a.flightBeat=(a.flightBeat+h*(m.id===2?5.15+a.speed*3.4:3.55+2.2*a.speed))%TAU;
 a.tailBeat=(a.tailBeat+h*(m.id===3?2.1:3)*(1+.63*a.speed))%TAU;
 strike(a,h);
 // Delayed steering and rolling: a faster shoulder spring drives the
 // hair, then two low-pass stages carry a turn down the tail.
 a.turn+=(a.turnKick-a.turn)*(1-exp(-h*15));
 a.lag+=(a.turn-a.lag)*(1-exp(-h*6));
 chase(a,"tail","tailV",a.lag,h,13);
 const push=a.speed*.56+m.bank*.75-.5*a.brake+.23*m.jump;
 chase(a,"reins","reinsV",push+a.thrust+.92*a.dash+.63*a.dive-.45*a.charge,h,27);
 chase(a,"roll","rollV",a.turn+.21*a.lastY*a.speed,h,20);
 // Separate seat compression, weight transfer and cloth inertia. The seat
 // settles first on landing. Robe and mane change heading a little later.
 const wave=m.phase*TAU;
 const foot=m.id===1?.56*sin(wave*2-.9)*m.pace*(1-m.jump):0;
 const pull=a.speed*.58+a.roll*.17+.46*a.dash+.39*a.dive-.45*a.brake;
 chase(a,"body","bodyV",pull,h,20);
 chase(a,"silk","silkV",a.body+min(.4,pull*.33)-.18*a.tail,h,13);
 a.flutter=(a.flutter+h*(5.6+6*a.speed+2.4*m.wind))%TAU;
 chase(a,"heave","heaveV",foot+.61*a.impact-.28*m.jump+.37*a.brake,h,30);
 chase(a,"weight","weightV",a.heave-.29*foot,h,17);
}
export function wingBeat220(m){
 const s=m.saddle;
 // Shorter power stroke and softer, folded recovery on the upstroke.
 return sin(s.flightBeat-.26*cos(s.flightBeat))*(1-.49*m.wind-.37*s.dive-.37*s.dash);
}
