// Extra practice targets live only on the arena's disposable wooden dummy.
// All cue times run on the simulation clock (including half-speed playback).
import {FIXED_DT} from "./perf.js";

export const range242=175;
export const arc242=Math.PI*64/180;
export const timing242=.32;
export const wind242=1.04;
const startCos=Math.cos(arc242);
export const postTypes={
 armor:{name:"重甲木桩",hint242:"站稳免挑空 · 击破金条解除减伤"},
 aerial:{name:"浮空木桩",hint242:"挑飞后在空中追击 · 延长浮空窗口"},
 sentry:{name:"拆招机偶",hint242:"扇面转金时，用太刀反击或闪避"}
};

export function setupPost242(m,id){
 const model=postTypes[id];
 if(!m?.isDummy||!model)return;
 m.post242=id;
 m.guide242=model;
 m.title242="∞ "+model.name;
 if(id==="armor"){
  m.poiseLocked=true;
  m.poise=m.poiseMax=165;
 }
 if(id==="sentry"){
  m.watch242={
   rest:.65,wind:0,slash:0,angle:0,side:1,attempts:0,perfect:0,
   result:"",message:0
  };
 }
}

// The blade cannot track the player after the sector has been drawn.
// Use the real defence path, but do not wear down the isolated practice avatar.
function spar(g,m,s,dx,dy,r){
 s.slash=.26;
 s.rest=1.63;
 s.attempts++;
 s.message=1.25;
 if(r>range242||dx*Math.cos(s.angle)+dy*Math.sin(s.angle)<r*startCos){
  s.result="避开斩击";
  return;
 }
 const cast=g.flow241.cast;
 const guarded=cast?.parried;
 const dodge=g.p.dash>0&&g.p.inv>0;
 const hp=g.s.hp;
 g.s.hp=Math.max(hp,2);
 g.hurt(1,m);
 const hit=g.s.hp<Math.max(hp,2);
 g.s.hp=Math.max(hp,g.s.hp-(hp<2?2-hp:0));
 if(cast?.id===17&&!guarded&&cast.parried===2){
  s.perfect++;
  if(s.flurry)s.rest=.16;
  s.result="精准镜返";
 }else if(cast?.id===17&&!guarded&&cast.parried){
  s.result="格挡成功 · 稍早";
 }else if(dodge)s.result="完美闪避";
 else s.result=hit?"未挡住":"成功化解";
}

export function stepPost242(g,m){
 if(m.post242==="aerial"){
  // Lighter springs grant a longer *real* rise and pursuit opportunity.
  // Do not lift the post on harmless hits or during the scripted finisher.
  if(!g.p.follow&&m.launch>0&&g.p.launchTarget===m&&!m.spring242){
   m.launch=Math.max(1.03,m.launch);
   m.liftV=Math.max(399,m.liftV||0);
   m.spring242=true;
  }else if(!(m.launch>0))m.spring242=false;
  return;
 }
 m.liftV=m.lift=m.launch=m.knock=0;
 if(g.p.launchTarget===m)g.p.launchTarget=null;
 const s=m.watch242;
 if(!s)return;
 const dt=FIXED_DT;
 const dx=g.p.x-m.x,dy=g.p.y-m.y,r=Math.hypot(dx,dy);
 s.message=Math.max(0,s.message-dt);
 s.slash=Math.max(0,s.slash-dt);
 if(m.frozen>0||m.broken>0||m.stun>0){
  s.wind=0;
  s.rest=Math.max(.45,s.rest);
  return;
 }
 if(s.wind>0){
  s.wind=Math.max(0,s.wind-dt);
  if(s.wind<=0)spar(g,m,s,dx,dy,r);
 }else if((s.rest=Math.max(0,s.rest-dt))<=0&&r<=range242){
  const repeat=s.flurry&&s.result==="精准镜返"&&s.perfect%3!==0;
  if(s.attempts&&g.arena.dojo241?.demo&&!repeat)return;
  // Leave a usable I window for the next incoming slash without refilling CD.
  const w=g.p.ars.weapon;
  if(!repeat&&(w===4||w===5)&&g.flow241.cd[w*4+1]>wind242-.45)return;
  s.angle=Math.atan2(dy,dx);
  s.side*=-1;
  s.wind=repeat?.69:wind242;
 }
}
