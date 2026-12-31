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

// Linked U crosses close to the ground. I turns back over the other
// shoulder. Settle early so a buffered J inherits a planted foot.
const pass245=[
 [0,4,0,0,0,1,0],[.18,13,0,-.046,-3,.95,.17],[.34,9,2,.049,1,.98,.095],
 [.45,3,4,.158,8,1,-.29],[.53,3,3,.125,7,.99,-.1],[.60,10,2,.073,6,.976,.23],
 [.74,11,0,.032,1,.966,.06],[.87,4,0,-.012,-.45,1.009,-.024],[1,4,0,0,0,1,0]
];
const wheel245=[
 [0,4,0,0,0,1,0],[.11,13,0,.046,-2,.946,.21],[.25,9,4,.12,5,.98,-.21],
 [.36,5,9,-.019,3,1.013,-.09],[.46,5,12,-.107,0,1.02,.27],
 [.55,10,9,-.03,1,1,.121],[.66,3,1,.128,5,.957,-.25],
 [.76,11,0,.052,1,.961,-.064],[.89,4,0,-.011,-.31,1.008,.02],[1,4,0,0,0,1,0]
];
// The last impact is at .85, not at the end of the recovery. Keep the
// silhouette airborne for the sixth stroke, then compress at ground level.
const coda245=[
 [0,4,0,0,0,1,0],[.085,13,0,-.047,-4,.939,.25],[.16,3,3,.139,6,.98,-.22],
 [.27,10,6,-.074,1,1,.24],[.38,9,10,.078,5,1,-.26],[.49,3,2,.121,3,.948,.21],
 [.55,13,0,.062,-2,.927,.12],[.60,5,11,-.057,1,1.027,-.28],
 [.71,7,38,-.177,1,1.012,.32],[.757,7,36,-.137,1,1.015,.29],
 [.806,10,19,.094,5,1.038,-.04],[.85,11,0,.153,7,.916,-.31],
 [.88,11,0,.118,5,.928,-.19],[.945,4,0,-.025,-1,1.013,.047],[1,4,0,0,0,1,0]
];
// A short chase leads with the shoulder, turns through the guard and
// catches on the other foot. Its contacts still come from the U timeline.
const pursuit244=[[0,4,0,0,0,1,0],[.15,13,1,-.09,-6,.93,-.2],
 [.32,2,12,.13,7,.99,-.11],[.49,9,17,.09,3,.98,.18],
 [.64,3,11,.12,8,.98,.07],[.81,11,0,.055,4,.93,-.06],[1,4,0,0,0,1,0]];

// Spell gestures: vertical reach, staff sweep, balance, trailing cloth.
// They can begin on any one of the three elemental animation tracks.
const gestures244=[
 [14,.22,.09,7], [6,-.31,-.067,8], [19,-.25,.06,11],
 [22,.34,-.084,13], [12,-.42,-.052,9], [9,.12,-.093,5],
 [17,.28,.09,10], [11,-.18,-.063,6], [21,-.34,.078,11]
];
function extremePose244(flow,a,o){
 const x=flow.extreme,u=a.u;
 if(a.pursuit244){
  const across=windowed(u,.03,.28,.48,.82);
  o.pull+=9*across;o.swing-=.21*across;
 }else if(a.id===11){
  // Fold the legs under the pole in flight. Both feet meet the ground
  // on the first hit, then a small elbow recoil sells the aftershock.
  const vault=windowed(u,.1,.33,.45,.56);
  const ground=windowed(u,.49,.57,.6,.72);
  const wave=windowed(u,.606,.69,.7,.82);
  o.rise+=6*vault;
  if(a.aerial244&&a.fromAir244){
   const tuck=windowed(u,0,.12,.18,.4);
   o.rise+=34*(1-ease(u,.095,.29));
   o.tilt-=.085*tuck;o.swing-=.21*tuck;
   if(u>.036&&u<.16)o.index=6;
  }
  if(a.special244){
   const snap=windowed(u,.37,.5,.53,.67);
   o.dx+=6*snap;o.tilt+=.059*snap;o.pull+=7*snap;
  }
  o.swing+=.23*ground-.17*vault-.16*wave;
  o.tilt+=.055*ground-.044*vault-.037*wave;
  o.sy-=.036*ground;o.pull+=5*wave;
 }else if(a.w===2&&(a.aerial244||x?.thunder>0)){
  const hang=windowed(u,.02,.22,.65,.97);
  o.tilt+=(a.aerial244?-.055:.019)*hang;
  o.swing+=.079*hang*(a.id===9?-1:1);
  o.pull+=5*hang;o.dx+=2.4*o.trail;
 }else if(a.w===3&&x?.over>0){
  const gesture=gestures244[x.spell];
  if(!gesture)return;
  const spread=windowed(1.8-x.over,0,.082,.142,.44)*windowed(u,0,.082,.86,1);
  o.rise+=gesture[0]*spread;o.swing+=gesture[1]*spread;
  o.tilt+=gesture[2]*spread;o.pull+=gesture[3]*spread;
 }else if(a.id===17&&a.parried&&x?.mirror>0){
  const catchEdge=windowed(5-x.mirror,0,.05,.064,.25)*(1-ease(u,.78,1));
  o.dx-=6*catchEdge;o.tilt-=.074*catchEdge;o.swing+=.19*catchEdge;
 }else if(a.id===23&&a.holding&&x?.block>0){
  const brace=windowed(.66-x.block,0,.08,.48,.66);
  o.dx+=5*brace;o.tilt+=.082*brace;o.swing-=.23*brace;
 }else if(a.special244&&!a.holding){
  if(a.id===3){
   const summon=windowed(u,.065,.32,.55,.79);
   const cast=windowed(u,.56,.75,.79,.94);
   o.rise+=18*summon;o.tilt+=.075*(cast-summon);
   o.swing+=.25*(cast-summon);o.pull+=11*summon;
  }else if(a.id===7){
   const turn=windowed(u,.22,.34,.44,.54),kick=windowed(u,.49,.63,.7,.81);
   o.dx-=6*turn;o.rise+=9*turn+10*kick;
   o.tilt+=.091*(turn-kick);o.swing+=.28*(kick-turn);
   o.pull+=6*kick;
  }else if(a.id===19){
   const gather=windowed(u,.03,.19,.34,.439);
   const cross=windowed(u,.35,.445,.48,.62),catchBlade=windowed(u,.62,.77,.82,.96);
   o.tilt+=.045*cross-.048*catchBlade;o.sy-=.034*gather;
   o.dx+=6*(cross-gather);o.swing-=.21*cross;o.pull+=9*(cross-catchBlade);
  }else if(a.id===23){
   const load=windowed(u,0,.19,.23,.39),slam=windowed(u,.31,.43,.46,.57);
   const rebound=windowed(u,.48,.58,.62,.76);
   o.rise+=12*load;o.dx-=4*(load+rebound);
   o.tilt+=.055*(slam-load-rebound);o.swing+=.19*(load-rebound);
   o.pull+=6*(slam-load);o.sy=max(.815,o.sy-.023*slam);
  }
 }
}

// Secondary body accents use the effect clock, not the number of rendered
// frames. They leave the authored contact cell and collision anchor intact.
// Weapon: centre-of-mass lift, lean, wrist, extension, knee compression.
const accents250=[
 [9,-.038,-.19,6,.013],[6,.061,.21,5,.019],[3,.049,-.15,8,.035],
 [12,-.067,.24,4,.012],[2,.081,-.27,9,.025],[0,.063,.18,5,.044]
];
const contact250=[.27,.19,.17,.18,.08,.095];
function accent250(flow,o,sp,scale,face){
 const pool=flow.ascend?.fx,weapon=flow.weapon;
 if(!pool||weapon<0||weapon>=6)return 0;
 let current=null;
 for(let i=0;i<pool.length;i++){
  const e=pool[i];
  if(e.life>0&&e.w===weapon&&e.kind!=="flight"&&e.kind!=="parry"&&
    (!current||current.seed<e.seed))current=e;
 }
 if(!current)return 0;
 const t=current.max-current.life,sky=current.kind==="sky";
 const contact=sky?.127:current.kind==="execute"?.079:contact250[weapon];
 const charge=windowed(t,0,contact*.51,contact*.68,contact);
 const snap=windowed(t,contact*.61,contact,contact+.034,contact+.19);
 const recovery=windowed(t,contact+.06,contact+.15,contact+.17,contact+.3);
 if(!(charge||snap||recovery))return 0;
 const row=accents250[weapon];
 const lift=(row[0]+(sky?9:0))*charge+.31*row[0]*recovery;
 const tilt=row[1]*(snap-.64*charge-.38*recovery);
 if(o){
  const weight=windowed(flow.cast.u,.02,.14,.82,1);
  o.rise+=lift*weight;
  o.tilt+=tilt*weight;
  o.sy=max(.815,o.sy-weight*snap*row[4]);
  o.swing+=row[2]*(snap-.64*charge-.37*recovery)*weight;
  o.pull+=row[3]*(snap-.47*charge)*weight;
  o.dx+=row[3]*(snap*.39-recovery*.23)*weight;
 }else{
  sp.lift+=lift*scale;
  sp.tilt+=face*tilt;
  sp.squashY*=1-snap*row[4];
 }
 return .12*charge+.071*snap;
}

// Carry altitude between casts and J without moving the collision anchor.
// A fresh K only lifts enemies. Fast and cinematic K meet the floor at
// their actual contact times; an airborne L owns the entire descent.
const lean244=[-.016,.026,-.022,-.009,.015,.029];
const extension244=[.108,.075,.119,.093,.064,.054];
export function carry244(sp,flow,p,t,face,scale,idle){
 const x=flow.extreme,w=flow.weapon,a=flow.cast;
 let wing=0;
 if(w===2&&a?.id!==11&&x.air>0){
  const float=ease(flow.clock-(x.airStart??flow.clock-.16),0,.156)*ease(x.air,0,.226);
  const high=(34+1.9*sin(t*6.3))*scale*float;
  sp.lift=a?sp.lift+high:max(sp.lift,high);
  wing=.17*float;
 }else if(w===2&&!a&&p?.ars?.weapon===2&&p.cast>0&&!p.art&&
  (p.enhanced||p.ars.skill?.weapon===2&&p.ars.skill.life>0)){
  const u=p.enhanced?(.84-p.cast)/.59:p.ars.skill.age/.188;
  const lift=windowed(u,0,.55,.63,1),dive=windowed(u,.52,.9,1.07,1.45);
  sp.lift=max(sp.lift,scale*lift*(p.enhanced?77:29));
  sp.tilt+=face*(.122*dive-.056*lift);
  sp.squashY-=.038*windowed(u,.87,1,1.075,1.33);
  wing=.18*lift;
 }else if(w===3&&!a&&sp.motion<0&&x.spell>=0&&(x.over>1.36||x.echoTime>2.56)){
  // A rune woven during a cooldown can complete without a casting cel.
  const release=x.over>0?1.8-x.over:3-x.echoTime;
  const bend=windowed(release,0,.12,.155,.44),gesture=gestures244[x.spell];
  sp.lift+=bend*gesture[0]*.34*scale;sp.tilt+=face*bend*gesture[2]*.55;
  wing=.13*bend;
 }else if(!a&&x.cosmetic&&idle>0&&sp.motion<0&&w>=0&&w<6){
  const inhale=sin(t*2.25+.39*w),stance=ease(idle,.095,.55);
  sp.tilt+=face*stance*(lean244[w]+.005*inhale);
  sp.squashY*=1+stance*(.005*inhale+(w===5?-.014:.005));
  wing=extension244[w]*stance*(.81+.19*inhale);
 }
 if(!a&&!p?.follow&&flow.ascend)wing+=accent250(flow,null,sp,scale,face);
 return wing;
}

// The dive peaks before impact. The second damage beat is the ground wave.
function clock(a,u){return a.id===11?(u<.57?u*.72/.57:.72+(u-.57)*.28/.43):u;}
export function flowPose241(flow,t,out){
 const a=flow?.cast;
 if(!a){out.index=-1;out.rise=out.tilt=out.dx=out.dy=out.swing=0;out.sx=out.sy=1;out.charge=out.pull=out.trail=out.flash=0;return out;}
 const u=clock(a,sat(a.u)),track=a.pursuit244?pursuit244:
  a.dance243?(a.id===4?pass245:wheel245):a.id===7&&a.bank243?coda245:tracks[a.id];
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
 extremePose244(flow,a,out);
 if(flow.ascend&&!a.holding)accent250(flow,out);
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
 // Linked attacks have authored left/right wrist arcs. The sign of the
 // strongest hit flips mid-stroke, so only use its magnitude for recoil.
 const dancing=a.dance243||a.id===7&&a.bank243;
 out.dx+=(dancing?2:weight[w])*drive;
 if(!dancing)out.tilt+=drive*(w===3?-.048:w===5?.061:.044)*side;
 out.sy=max(.828,out.sy-(w===5?.042:.019)*tail*b);
 if(!dancing)out.swing+=flex[w]*side*drive;
 out.trail=strike*b;out.flip=side;
 out.pull=14*(strike-.7*tail+.3*lead)*b;
 out.flash=sat((u-.1)*1.37);
 if(a.id===3){
  // The hand conducting the descent is distinct from the last slam.
  out.rise+=1.65*tail*b;
  if(a.branch!==2&&u>.805&&u<.92)out.index=11;
 }else if(dancing){
  const dive=a.id===7?windowed(u,.59,.7,.76,.85):0;
  out.pull+=4*drive+11*dive;
  out.sx=1-(out.sy-1)*.4;
 }else if(a.id===7){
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
 equipped242(c,sp,player,pose,k,id,angle,len,pose.pull||0,drawn,gain,pose.flash||0,lite,null,null,flow.extreme?.cosmetic);
}
