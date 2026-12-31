import {baseInk,TAU,ease,sat,windowed} from "./flowInk241.js";
import {skills241} from "./flowData241.js";
import {bladePose} from "./heldBlade.js";
import {equipped242,paintBody242,correctPitch242,reach242} from "./motion242.js";
const {sin,cos,PI,max,min}=Math;
// Pose tracks in normalized attack time. An exposed drawing changes on the
// beat, but center of mass, grip pitch, launch and recoil move continuously.
// [beat, cel, vertical displacement, bank, horizontal weight, stretch, wrist]
const tracks=[
 // Star sword. Low start, floating guard, draw-in and overhead judgement.
 [[0,4,0,0,0,1,0],[.16,13,1,-.06,-4,.93,-.15],[.3,2,10,.11,6,.99,.05],[.59,1,7,.065,8,.98,-.07],[.8,3,0,.04,3,.95,.12],[1,4,0,0,0,1,0]],
 [[0,5,0,0,0,1,0],[.19,6,5,-.06,-2,1.02,-.15],[.38,15,23,-.02,-3,1.02,0],[.66,15,20,0,0,.99,0],[.83,5,4,.01,1,.97,.12],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.12,5,2,-.12,-4,1,-.17],[.27,1,5,.06,4,1,.13],[.43,9,7,.04,2,.98,-.13],[.59,10,5,.09,5,.98,.13],[.78,11,0,.04,1,.94,.06],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.15,6,8,-.045,-3,1.02,-.06],[.34,15,27,-.04,0,1.03,0],[.52,15,32,-.03,0,1.01,0],[.68,5,22,.04,4,1,-.07],[.79,10,5,.09,7,.97,.16],[.88,11,0,.06,3,.94,.04],[1,4,0,0,0,1,0]],
 // Twin daggers. Blink, wheel, split and the tempo of the execution.
 [[0,4,0,0,0,1,0],[.14,13,5,.03,-5,.95,-.1],[.32,9,14,-.025,1,.95,.21],[.48,3,10,.13,7,1,-.06],[.66,10,5,.18,5,.98,-.15],[.8,11,0,.04,1,.93,0],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.12,13,6,.05,-4,.95,.08],[.25,9,15,.08,2,.98,-.15],[.41,5,19,-.06,4,1,.08],[.56,9,16,.03,0,.99,.1],[.72,3,8,.095,4,.96,.11],[.88,4,0,.1,0,.94,.1],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.2,13,1,.03,-6,.94,-.06],[.34,9,5,-.08,-4,.96,.04],[.49,15,17,0,0,1.01,0],[.63,15,16,0,0,1,0],[.82,5,3,-.04,0,.98,.19],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.11,13,2,.09,-3,.96,.23],[.22,3,12,.11,6,1,-.16],[.33,9,18,-.02,1,.97,.13],[.45,10,10,.16,3,.97,.16],[.56,5,18,-.09,1,1.02,.2],[.69,7,34,-.18,3,1,.09],[.79,10,6,.12,7,.98,.16],[.89,11,0,.08,1,.93,.06],[1,4,0,0,0,1,0]],
 // Spear. The same pole continuously tracks both hands during every thrust.
 [[0,4,0,0,0,1,0],[.12,1,2,-.06,-6,.94,-.12],[.28,2,7,.1,4,.98,-.04],[.68,2,7,.06,8,1,-.02],[.81,3,0,.07,6,.96,-.13],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.16,11,0,.04,-5,.91,.14],[.31,3,4,.05,3,.97,-.12],[.45,5,11,-.09,6,1.03,-.22],[.62,6,20,-.14,3,1,-.26],[.81,5,8,-.03,3,1,.08],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.1,1,0,-.06,-4,.95,-.08],[.21,2,4,.08,7,1,.03],[.78,2,3,.1,7,.99,-.02],[.9,1,1,.02,-1,.97,-.1],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.12,11,0,.04,-4,.91,0],[.26,6,29,-.18,1,1.03,-.2],[.43,7,78,-.16,4,1,-.06],[.56,7,85,-.09,5,1.02,-.25],[.65,10,49,.27,6,1.02,.34],[.72,11,0,.1,8,.9,.4],[.82,11,1,.07,4,.95,.08],[1,4,0,0,0,1,0]],
 // Staff. Cast, spread, lift, invert.
 [[0,5,0,0,0,1,0],[.17,6,5,-.11,-4,1.03,-.12],[.34,1,7,.06,3,.98,-.04],[.49,2,6,.1,5,1,-.08],[.65,1,4,-.06,-2,.96,-.16],[1,5,0,0,0,1,0]],
 [[0,5,0,0,0,1,0],[.25,6,10,-.08,-3,1.02,-.19],[.4,15,16,-.02,0,.99,0],[.6,15,19,0,0,1.03,0],[.72,3,0,.12,4,.91,.18],[.87,4,0,.04,1,.99,0],[1,5,0,0,0,1,0]],
 [[0,5,0,0,0,1,0],[.16,6,10,-.15,-2,1,-.21],[.37,6,25,-.07,0,1.02,-.35],[.64,6,23,-.08,-1,1,-.29],[.81,1,7,.08,4,.99,-.18],[1,5,0,0,0,1,0]],
 [[0,5,0,0,0,1,0],[.2,6,10,-.04,-4,1.04,-.3],[.36,15,33,0,0,.99,0],[.53,15,42,-.03,1,1,0],[.66,1,26,.06,5,1.02,-.07],[.75,3,3,.1,5,.95,-.09],[.88,4,0,.03,1,.96,.03],[1,5,0,0,0,1,0]],
 // Moon sabre. Restrained draws, short counter, then the sheathed pause.
 [[0,4,0,0,0,1,0],[.18,13,2,.02,-4,.95,.2],[.36,9,12,.12,6,1,.14],[.57,1,9,.06,8,.99,.13],[.72,3,2,.09,4,.95,-.1],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.14,1,1,-.04,-2,.97,-.24],[.3,5,2,-.07,-3,.98,-.29],[.73,5,1,-.07,-3,.98,-.22],[.85,1,2,.02,4,.97,-.17],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.09,13,4,.04,-3,.97,0],[.19,1,7,.09,4,1,.06],[.29,10,3,.1,3,.94,-.08],[.39,5,10,-.08,2,1.04,.06],[.49,9,16,-.09,0,1,-.08],[.59,1,12,.05,5,.98,.04],[.69,8,9,-.07,0,1.02,.25],[.79,10,4,.08,5,.97,-.12],[.9,11,0,.07,1,.94,.05],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.17,13,0,-.03,-4,.94,.23],[.35,13,0,-.06,-7,.93,.23],[.46,2,9,.1,11,.99,.07],[.53,9,8,.07,7,1,.075],[.64,3,1,.07,2,.96,-.13],[.77,4,0,-.03,1,.98,.06],[1,4,0,0,0,1,0]],
 // Greatsword. Linger at full extension, drop sharply and settle low.
 [[0,4,0,0,0,1,0],[.2,8,5,-.09,-3,.99,.2],[.37,8,16,-.18,-6,1.02,.26],[.49,10,8,.12,6,.97,.13],[.58,11,0,.09,8,.9,.06],[.77,11,0,.05,4,.97,0],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.2,5,0,-.04,-2,.94,-.3],[.38,5,1,-.03,-4,.95,-.48],[.82,5,0,-.03,-5,.96,-.5],[1,4,0,0,0,1,0]],
 [[0,4,0,0,0,1,0],[.1,8,1,-.14,-4,.97,.13],[.23,9,8,.02,3,1,.06],[.41,1,4,.07,5,.98,.18],[.6,9,6,-.07,1,.99,-.06],[.79,3,7,.06,4,.98,-.19],[.88,11,0,.08,3,.93,.06],[1,4,0,0,0,1,0]],
 [[0,8,4,-.15,-6,1.01,.18],[.19,8,19,-.19,-6,1.03,.23],[.33,10,12,.19,7,1,.19],[.43,11,0,.15,11,.88,.07],[.6,11,1,.11,6,.94,.11],[.84,4,0,.04,2,.98,.035],[1,4,0,0,0,1,0]]
];

// The dive peaks before impact. The second damage beat is the ground wave.
function clock(a,u){return a.id===11?(u<.57?u*.72/.57:.72+(u-.57)*.28/.43):u;}
export function flowPose241(flow,t,out){
 const a=flow?.cast;
 if(!a){out.index=-1;out.rise=out.tilt=out.dx=out.dy=out.swing=0;out.sx=out.sy=1;out.charge=out.pull=out.trail=out.flash=0;return out;}
 const u=clock(a,sat(a.u)),track=tracks[a.id];
 let i=1;while(i<track.length-1&&u>track[i][0])i++;
 const before=track[i-1],after=track[i],w=ease(u,before[0],after[0]),p=1-w;
 out.index=w<.5?before[1]:after[1];out.dx=p*before[4]+w*after[4];out.dy=0;
 out.tilt=p*before[3]+w*after[3];out.rise=p*before[2]+w*after[2];
 out.sy=p*before[5]+w*after[5];out.sx=1-(out.sy-1)*.32;
 out.swing=p*before[6]+w*after[6];
 if(a.holding){
  const h=sat((a.held??a.age)/.23);
  out.index=h<.63?4:8;out.rise=0;out.tilt=-.12*h;
  const heat=sat(a.charge||0);
  out.dx=-(6+3*heat)*h;out.sy=.95-.044*heat*h;out.swing=.11+.17*heat+.018*sin(t*5.3);
  out.tilt=(.031-.154*h)-.046*heat;out.sx=1.01+.016*heat;
 }else if(a.id===10&&u>.12&&u<.78){
  const beat=(u-.16)*TAU/.08;
  out.index=cos(beat)<-.32?1:2;out.dx+=cos(beat)*6;
  out.swing+=.091*sin(beat*.46);out.tilt+=.025*cos(beat);
 }else if(a.id===22&&u>.14&&u<.84){
  const beat=u*TAU/.256;
  out.index=cos(beat)<0?9:1;out.tilt+=.07*cos(beat);out.swing+=.14*sin(beat);
 }
 recoil242(a,out);
 return out;
}
// Retain authored cels above, articulate the wrist, recoil and cloth on
// the actual contact schedule (including branch-specific and delayed hits).
const flex=[.23,.33,.16,.25,.19,.29],weight=[2.6,4.8,6,-3.5,2.2,5.9];
function recoil242(a,out){
 const w=a.w,u=a.u;
 let strike=0,tail=0,lead=0,side=1;
 if(!a.holding){
  const beats=a.beats||skills241[a.id].hits;
  const quick=w===1||a.id===10||a.id===18,span=quick?.091:.18;
  for(let i=0;i<beats.length;i++){
   const offset=u-beats[i];
   if(offset<-.11||offset>.26)continue;
   lead=max(lead,windowed(offset,-.103,-.057,-.033,0));
   const drive=windowed(offset,-.066,0,.009,span);
   if(drive>strike){
    strike=drive;side=(w===1||a.id===18)&&i%2===0?-1:1;
   }
   tail=max(tail,windowed(offset,.01,.076,.089,span*1.41));
  }
 }
 // Fading the envelope keeps the last recoil pinned to the rest pose.
 const b=1-ease(u,.87,1);
 const drive=(strike-.53*lead-.27*tail)*b;
 out.charge=a.id===23?sat(a.charge||0):0;
 out.dx+=weight[w]*drive;
 out.tilt+=drive*(w===3?-.048:w===5?.061:.044)*side;
 out.sy=max(.828,out.sy-(w===5?.042:.019)*tail*b);
 out.swing+=flex[w]*side*drive;
 out.trail=strike*b;out.flip=side;
 out.pull=14*(strike-.7*tail+.3*lead)*b;
 out.flash=sat((u-.1)*1.37);
 if(a.id===3){
  // The hand conducting the descent is distinct from the last slam.
  out.rise+=1.65*tail*b;
  if(a.branch!==2&&u>.805&&u<.92)out.index=11;
 }else if(a.dance243){
  // Cross low on the passing cut. Rise through the returning half turn.
  const sweep=sin(PI*u),turn=sin(TAU*u);
  if(a.id===4){
   out.tilt+=.095*turn;out.dx+=6*sweep;out.swing-=.24*sweep;
   out.sy-=.026*sweep;out.pull+=6*drive;
  }else{
   out.tilt-=.068*turn;out.rise+=4.7*sweep;
   out.swing+=.26*turn;out.dx+=3.7*turn;
  }
 }else if(a.id===7){
  if(a.bank243){
   const drop=windowed(u,.62,.77,.81,.94);
   out.rise+=18*drop;out.tilt-=.13*drop;out.pull+=10*drop;
   out.sy-=.067*windowed(u,.82,.86,.89,.97);
  }
  out.dx+=4.4*sin(u*TAU*4.69)*windowed(u,.11,.22,.75,.82);
  out.tilt+=side*.047*out.trail;
 }else if(a.id===11){
  out.swing+=.14*windowed(u,.35,.5,.55,.7);
  out.pull+=11*windowed(u,.35,.56,.62,.8);
 }else if(w===3){
  const arc=sin(u*PI)*sin(TAU*u+.8);
  out.swing+=.31*arc;
  out.pull-=13*arc;
  out.tilt-=.052*arc;
 }else if(a.id===19){
  out.tilt+=.133*windowed(u,0,.18,.23,.43);
  if(u>.58&&u<.8)out.index=u<.677?3:4;
  out.dx-=3*windowed(u,.5,.67,.79,.88);
 }else if(a.id===23){
  const h=out.charge;
  if(a.holding){
   out.pull=-6*h+2.6*sin(TAU*(a.held||0));
  }else{
   const drag=windowed(u,0,.06,.23,.41),whip=windowed(u,.25,.42,.49,.68);
   out.tilt-=.055*h*drag;
   out.rise+=7*h*drag;out.dx+=4*h*(whip-drag);
   out.pull+=9*h*(whip-drag);
   out.swing+=.15*h*(drag-whip);
  }
 }
}

export function flowCell241(c,image,sp,flow,pose,lite,player){
 const a=flow.cast,k=a.w,g=bladePose("combat",sp.index);
 paintBody242(c,image,sp,pose.pull,lite);
 if(!g)return;
 const id=k===3?min(5,a.slot+3):baseInk[k];
 const angle=correctPitch242(sp.index,k,g.angle,pose.swing,pose.tilt||0);
 const drawn=a.id===19?windowed(a.u,.31,.435,.666,.81):1;
 const gain=a.holding?0:(pose.trail||0);
 const len=reach242(k)*(1+gain*.026);
 equipped242(c,sp,player,pose,k,id,angle,len,pose.pull||0,drawn,gain,pose.flash||0,lite);
}
