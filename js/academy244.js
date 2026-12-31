import {WEAPONS} from "./arsenal.js";
import {tones241,skills241} from "./flowData241.js";
import {label} from "./cloud2.js";
import {flowPose241,flowCell241} from "./flowPose241.js";
import {glint,gem,glow,baseInk,TAU} from "./flowInk241.js";

import {laurels244,styles244,guides244,goals244,record244,normalize244,completed244,skins} from "./academyData244.js";
import {spells244 as spells} from "./extreme244.js";
export * from "./academyData244.js";

const units=["连追","连舞","落雷","法术","连返","重斩"],still=[.155,.43,.282,.195,.445,.195];

import {lotus250} from "./guide250.js";
export function academy244(s,w){
 if(!Number.isInteger(w)||w<0||w>=6)w=0;
 const a=normalize244(s.academy244),bits=a.medals[w],best=a.best[w],guide=guides244[w];
 const keys=line=>[...line].map(k=>'<kbd>'+label(s,'Key'+k)+'</kbd>').join('');
 const chapters=WEAPONS.map((v,i)=>
  `<button data-action="academy244:${i}" aria-pressed="${i===w}" style="--ink:${tones241[i]}">
    <i style="background-position:${i%3*50}% ${i<3?0:100}%"></i><b>${v.name}</b><span>${completed244(a.medals[i])} / 5</span></button>`).join('');
 const moves=[0,2,4].map(i=>'<div><strong>'+keys(guide[i])+'</strong><span>'+guide[i+1].replace('{I}',label(s,'KeyI'))+'</span></div>').join('');
 const goals=goals244[w].map(([k,n,name,goal],i)=>{
  const ok=!!(bits&(1<<i)),v=best[k];
  return `<li class="${ok?"ac-earned":""}"><em>${ok?"✓":i+1}</em><b>${name}</b><span>${goal}</span><strong>${Math.min(n,v)} / ${n}</strong></li>`;
 }).join('');
 return `<div class="ac244" style="--ink:${tones241[w]}">
   <nav aria-label="选择演武兵器">${chapters}</nav>
   <div class="ac-stage">
    <section class="ac-hall">
     <small>${bits===31?"宗师称号已获得":"宗师称号预览"}</small>
     <h3>✦　${laurels244[w]}　✦</h3>
     <canvas width="720" height="536" data-pose244="${w}" data-crown="${bits===31}" aria-label="${WEAPONS[w].name}宗师展示"></canvas>
     <b>${skins[w]}　·　${bits===31?"已解锁":"完成五项解锁"}</b>
     <span>兵器光饰　／　待机星辉　／　演武亮相</span>
    </section>
    <section class="ac-goals"><h3>${styles244[w]}<span>最高${units[w]}　${best.peak}</span></h3>
    <ol>${goals}</ol>${w===1?lotus250(s):""}<div class="ac-steps">${moves}</div>
    ${w===3?'<div class="ac-spells">'+spells.map(([seq,name])=>'<span>'+keys(seq)+name+'</span>').join('')+'</div>':""}
    </section>
   </div>
   <footer><span>每项取单场最佳，实战与手动训练均可。示范和无冷却练习不计。</span>
   <button data-action="drill244:${w}:advanced">观看进阶示范</button>
   <button data-action="drill244:${w}:practice">亲自挑战　›</button></footer>
  </div>`;
}

// Use the same hand anchors and weapons as combat. The display is sampled
// from the main UI clock alone and never constructs or steps an arena.
let prior=null;
const preview={cast:{},extreme:{}},sp={sheet:"combat"},pose={},display={link242:0};
export function preview244(root,assets,now,reduced){
 const el=root.querySelector("canvas[data-pose244]");
 if(!el||!assets.combat)return;
 const w=+el.dataset.pose244,crown=el.dataset.crown==="true",f=preview.cast;
 if(el!==prior){
  prior=el;el.start244=now;preview.extreme.cosmetic=crown;
  const idx=w*4+3;
  Object.assign(f,skills241[idx],{dx:1,dy:0,bank243:w===1?12:0,beats:skills241[idx].hits,charge:w===5?1:0});
 }
 const t=(now-el.start244)*.001;
 const c=el.getContext("2d");
 if(!c)return;
 f.u=crown&&!reduced?Math.min(1,(t%3.6)/1.62):still[w];
 f.age=f.duration*f.u;
 const a=flowPose241(preview,t,pose),ink=baseInk[w];
 sp.index=a.index;
 display.link242=crown?.15:0;
 c.save();c.clearRect(0,0,720,536);c.translate(360,437);
 c.save();c.scale(1,.23);
 glow(c,ink,0,0,280,.6);
 for(let j=0;j<3;j++){
  c.beginPath();c.arc(0,0,187+14*j,0,TAU);c.strokeStyle=j===1?"#fff0bdab":tones241[w]+"8b";c.lineWidth=j===1?5:2;c.stroke();
 }
 c.restore();
 const clock=reduced?0:t;
 for(let i=0;i<16;i++){
  const angle=i*TAU/16+.15*clock;
  const x=Math.cos(angle)*205,y=Math.sin(angle)*47;
  gem(c,x,y,i%4?3:7,tones241[w],1);
  if(i%2===0)glint(c,x,((i*169-clock*37)%334+334)%334-358,6,tones241[w],.8);
 }
 c.translate((w===2?-49:-32)+a.dx*2.3,Math.min(-8,-a.rise*1.82)-Math.sin(clock*2)*4);
 c.rotate(a.tilt);c.scale(a.sx,a.sy);c.translate(-152,-288);
 flowCell241(c,assets.combat,sp,preview,a,reduced,display);
 c.restore();
}


// A lesson owns a short, reusable input ring. It lives on the disposable
// dojo, never in a story slot. Times are combat milliseconds, not wall time.
const names244=["KeyY","Space","","KeyJ","KeyU","KeyI","KeyO","KeyL","KeyK","KeyL"];
export class Coach244 {
 constructor(){
  this.inputs=Array.from({length:14},()=>({}));
  this.input=(slot,sec)=>{
   if(!Number.isInteger(slot)||!names244[slot+4]||!Number.isFinite(sec))return;
   const key=this.inputs[this.n%14];
   key.slot=slot;
   key.at=sec;
   key.delta=this.n>0?Math.round((sec-this.inputs[(this.n-1)%14].at)*1000):-1;
   this.n++;
  };
 }
 reset(g){
  this.n=0;this.pointer=0;this.wait=.36;this.since=0;
  this.show=false;
  this.flush=0;this.pending=false;
  this.blocked=false;
  this.flow=g.flow241.extreme;
  if(this.flow)this.flow.onInput=this.input;
 }
 observe(g,d){
  const f=g.flow241,e=f.extreme,w=d.form;
  if(!e)return;
  if(e.onInput!==this.input)e.onInput=this.input;
  if(d.demo||d.unlimited)this.blocked=true;
  if(this.blocked)return;
  const prev=g.s.academy244?.medals?.[w]||0;
  if(record244(g.s,w,e.stats[w])){
   const next=g.s.academy244.medals[w];
   this.pending=true;
   if(next!==prev){
    this.flush=0;
    g.note(next===31?"六武极境 · "+laurels244[w]+" 已解锁":WEAPONS[w].name+" · 极境挑战 "+completed244(next)+" / 5");
   }
  }
  if(this.pending&&f.clock>=this.flush){
   this.pending=false;
   this.flush=f.clock+2.5;
   g.emit("save");
  }
 }
 // Each input goes through the real controller. Wait for a hit, a knock-up,
 // a visible enemy wind-up, or a release before moving to the next motion.
 advance(g,d,dt){
  const f=g.flow241,c=f.cast,w=d.form,m=g.mobs[0];
  this.since+=dt;
  if(this.since>12||!m?.isDummy){
   if(c?.holding)g.command("flowRelease");
   d.demo=false;g.note("示范中断 · 按 8 重置再试");return;
  }
  if((this.wait-=dt)>0)return;
  const press=(key,wait)=>{
   g.command(key);
   this.pointer++;this.wait=wait;
  };
  const end=()=>{
   d.demo=false;g.note("示范结束 · 按 8 开始自己的挑战");
  };
  if(w===5){
   if(c?.holding){
    if(c.charge>=1)press("flowRelease",.22);
   }else if(!c){
    if(this.pointer>=8)return end();
    press("flow3",this.pointer>=6?.15:.25);
   }
   return;
  }
  if(w===4){
   const cue=m.watch242;
   if(cue.wind>0&&cue.wind<=.125&&cue.attempts===this.pointer&&this.pointer<3)press("flow1",.29);
   if(this.pointer===3&&cue.attempts===3&&!c)return press("flow3",.3);
   if(this.pointer>=4&&!c)return end();
   return;
  }
  if(w===0){
   if(!this.pointer)return press("flow0",.49);
   if(this.pointer<=6){
    if(!c&&!g.p.attack)press("attack",.46);
   }else if(!c&&!g.p.attack){
    if(this.pointer===7)press("flow3",.25);
    else end();
   }
   return;
  }
  if(w===2){
   if(!this.pointer)return press("flow3",.75);
   if(c||g.p.follow)return;
   if(this.pointer===1)return press("flow2",.4);
   if(this.pointer<5)return press("attack",.41);
   if(!g.p.attack)return end();
   return;
  }
  if(w===3){
   if(this.pointer<3)return press("flow"+this.pointer,.65);
   if(this.pointer===3)return press("attack",.58);
   if(!c&&!g.p.attack)return end();
  }
 }
}

export function timing244(g,d){
 const f=g.flow241,c=f.cast,watch=g.mobs[0]?.watch242;
 if(watch?.wind>0)return "来招倒计时　"+Math.ceil(watch.wind*1000)+" ms";
 if(c?.holding){
  const delta=Math.round((c.held-(c.branch===2?.84:1.2))*1000);
  return delta<0?"蓄满还需 "+(-delta)+" ms":"蓄满 · 松手或等 "+Math.max(0,Math.ceil((1.4-c.held)*1000))+" ms";
 }
 const a=f.weave;
 if(d.form===1&&a.next!==-2)return a.open?"接招还剩 "+Math.ceil((a.duration-a.elapsed)*1000)+" ms":"可提前输入";
 const k=d.coach.inputs[(d.coach.n-1)%14];
 if(k&&k.delta>=0)return "上次间隔　"+k.delta+" ms";
 return "按下技能，记录每次输入";
}

export function drawLog244(ui,g,d){
 const coach=d.coach, box=ui.log;
 const key=coach.inputs[(coach.n-1)%14];
 const current=key?.at;
 if(current===ui.keyTick&&ui.nKeys===coach.n&&ui.logRound===d.round)return;
 ui.logRound=d.round;ui.keyTick=current;ui.nKeys=coach.n;
 const parts=[];
 for(let n=coach.n-1;n>=Math.max(0,coach.n-14);n--){
  const entry=coach.inputs[n%14],k=entry.slot;
  const glyph=label(g.s,names244[k+4]);
  const name=k<0?k===-4?"星穹斩":k===-3?"闪避":"普通攻击":k===4?"武技 / 必杀":k===5?"松开蓄力":skills241[d.form*4+k].name;
  parts.push('<div><kbd>'+glyph+'</kbd><span>'+name+'</span><strong>'+(entry.delta<0?"开始":"＋"+Math.max(0,entry.delta)+" ms")+'</strong></div>');
 }
 box.innerHTML=parts.join("")||'<span>按键后显示最近 14 次输入与间隔</span>';
}
