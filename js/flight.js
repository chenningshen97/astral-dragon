// 星灯夜航. All coordinates are in the 1280 × 720 flight viewport.
// The course is a sequence of *arrival times* at the player's neutral X,
// so faster routes still give the same steering time between notes.
import { FIXED_DT } from "./perf.js";

const hz=1/FIXED_DT;
const center=300, mid=360;
const dashTicks=32, coolTicks=150;
const top=143, bottom=591;
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const axis=v=>Number.isFinite(v)?limit(v,-1,1):0;
export const FLIGHT_ROUTES = [
  {duration:42,goal:36,speed:330,hearts:5},
  {duration:50,goal:55,speed:396,hearts:4},
  {duration:58,goal:80,speed:450,hearts:3},
];

// A visible ribbon of stars always traces one clear path. The high branch
// of a fork leads to double stars, the low branch to a repair lantern.
function chart(course,seed) {
  let state=seed>>>0;
  function random() {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  const points=[];
  function put(kind,at,base,branch=0,drift=0,wind=0) {
    points.push({kind,at,base,branch,drift,wind,x:0,y:base,phase:random()*6.283,
      hit:-1,hitX:0,hitY:0,broken:false});
  }
  const sectors=(FLIGHT_ROUTES[course].duration-2)/4;
  let side=random()<.5?1:-1;
  for(let i=0;i<sectors;i++) {
    const start=1.55+i*4;
    const fork=i%3===2 || i===sectors-1;
    const bend=(course===2 && i%3===1);
    const gust=course>0 && i>0 && !fork && i%3===1;
    const amplitude=side*(i===0?94:118+random()*34+course*13);
    if(gust) put("wind",start+1.6,mid,0,0,-side);
    for(let k=0;k<10;k++) {
      const at=start+.4*k;
      const wave=Math.sin(k*Math.PI/10);
      if(fork && k>0) {
        const d=wave*158;
        put(k===3||k===5||k===7?"double":"star",at,mid-d,-1);
        put(k===5?"heal":"star",at,mid+d,1);
      } else {
        const offset=bend?Math.sin(k*Math.PI/5)*116*side:wave*amplitude;
        put("star",at,mid+offset);
      }
    }
    if(fork) {
      put("thorn",start+2,mid);
      if(course===2) put("thorn",start+1.12,mid,0,26);
    } else if(i>0) {
      // Place threats across the direct shortcut, not on the safe route.
      const drift=course===2?42:0;
      if(bend) {
        put("thorn",start+1,mid-side*42,0,drift);
        put("thorn",start+3,mid+side*42,0,drift);
      } else {
        put("thorn",start+2,mid,0,drift);
        if(course>0) put("thorn",start+1.28,mid-side*150,0,drift);
        if(course===2) put("thorn",start+2.8,mid-side*108,0,28);
      }
    }
    if(i===0 || random()<.76) side=-side;
  }
  return points.sort((a,b)=>a.at-b.at);
}

export class Flight {
  constructor(course=0,boost=0,seed=1) {
    this.course=course===1||course===2?course:0;
    this.boost=boost===1||boost===2?boost:0;
    const route=FLIGHT_ROUTES[this.course];
    this.duration=route.duration;
    this.speed=route.speed;
    this.goal=route.goal;
    this.maxHearts=this.hearts=route.hearts+Number(this.boost===1);
    this.radius=this.boost===2?79:53;
    this.x=center;
    this.y=mid;
    this.vx=this.vy=this.wind=0;
    this.t=this.tick=this.stars=this.score=this.combo=this.bestCombo=this.breaks=0;
    this.lastStar=-100;
    this.rank="C";
    this.done=this.won=false;
    this.dashCdMax=coolTicks/hz;
    this.dashing=this.dashCd=this.invulnerable=0;
    this.dashTrigger=false;
    this.bufferUntil=-1;
    this.dashEnd=this.nextDash=this.hurtEnd=0;
    this.onEvent=null;
    this.points=chart(this.course,seed);
    this.first=this.last=0;
    this.traceX=new Float32Array(80).fill(center);
    this.traceY=new Float32Array(80).fill(mid);
    this.positionObjects();
  }
  // Only process objects on or approaching the screen. A spent object
  // doubles as its own collection/impact burst until it scrolls out.
  positionObjects() {
    const points=this.points;
    while(this.first<this.last && points[this.first].x < -320) this.first++;
    while(this.last<points.length && (points[this.last].at-this.t)*this.speed+center<1580) this.last++;
    this.wind=0;
    for(let i=this.first;i<this.last;i++) {
      const o=points[i];
      o.x=center+(o.at-this.t)*this.speed;
      o.y=o.base+o.drift*Math.sin(this.t*2.2+o.phase);
      if(o.kind==="wind") {
        const u=Math.abs(o.x-this.x)/146;
        if(u<1) this.wind=o.wind*(1-u*u)*168;
      }
    }
  }
  steer(input) {
    const x=axis(input.x),y=axis(input.y);
    if(input.dash && !this.dashTrigger) this.bufferUntil=this.tick+12;
    this.dashTrigger=!!input.dash;
    if(this.tick>=this.nextDash && this.tick<=this.bufferUntil) {
      this.bufferUntil=-1;
      this.dashEnd=this.tick+dashTicks;
      this.nextDash=this.tick+coolTicks;
      this.onEvent?.("dash");
    }
    this.dashCd=Math.max(0,this.nextDash-this.tick)*FIXED_DT;
    this.dashing=Math.max(0,this.dashEnd-this.tick)*FIXED_DT;
    this.invulnerable=Math.max(0,this.hurtEnd-this.tick)*FIXED_DT;
    // A short impulse preserves vertical steering. Letting go springs X
    // back to cruising distance, while Y remains wherever the player left it.
    const desiredX=x?x*374:limit((center-this.x)*3,-270,270);
    const desiredY=y*438+(this.dashing?0:this.wind);
    this.vx+=(desiredX-this.vx)*.18;
    this.vy+=(desiredY-this.vy)*.21;
    const thrust=(this.dashEnd-this.tick)/dashTicks;
    if(thrust>0) this.vx=255+thrust*660;
    this.x=limit(this.x+this.vx*FIXED_DT,133,610);
    this.y=limit(this.y+this.vy*FIXED_DT,top,bottom);
    if(this.y===top || this.y===bottom) this.vy=0;
    if(this.x===133 || this.x===610) this.vx=0;
    const head=this.tick%this.traceX.length;
    this.traceX[head]=this.x;
    this.traceY[head]=this.y;
  }
  chain(value) {
    this.lastStar=this.tick;
    this.combo++;
    this.bestCombo=Math.max(this.combo,this.bestCombo);
    this.score+=value*(10+Math.min(10,Math.floor(this.combo/6)));
  }
  collect() {
    if(this.tick-this.lastStar>2*hz) this.combo=0;
    for(let i=this.first;i<this.last;i++) {
      const o=this.points[i];
      if(o.hit>=0 || o.kind==="wind") continue;
      const thorn=o.kind==="thorn";
      const r=thorn?48:this.radius+(this.dashing?27:0);
      const dx=o.x-this.x,dy=o.y-this.y;
      if(dx*dx+dy*dy>r*r) continue;
      if(thorn && !this.dashing && this.invulnerable) continue;
      o.hit=this.t;
      o.hitX=o.x;
      o.hitY=o.y;
      if(thorn) {
        if(this.dashing) {
          o.broken=true;
          this.breaks++;
          this.chain(4);
          this.onEvent?.("break");
        } else {
          this.hearts--;
          this.combo=0;
          this.hurtEnd=this.tick+144;
          this.invulnerable=144*FIXED_DT;
          this.vx=-355;
          this.onEvent?.("hit");
          if(!this.hearts) return;
        }
        continue;
      }
      if(o.kind==="heal") this.hearts=Math.min(this.hearts+1,this.maxHearts);
      const value=o.kind==="double"?2:1;
      this.stars+=value;
      this.chain(value);
      this.onEvent?.(o.kind);
      if(this.stars>=this.goal && this.stars-value<this.goal) this.onEvent?.("goal");
    }
  }
  step(input) {
    if(this.done) return;
    this.t=(++this.tick)*FIXED_DT;
    this.positionObjects();
    this.steer(input);
    this.collect();
    if(!this.hearts || this.tick>=this.duration*hz) {
      this.done=true;
      this.won=this.hearts>0 && this.stars>=this.goal;
      if(this.won) {
        // Choose a high fork or
        // break briars to exceed the ordinary one-star-per-note route.
        const notes=(this.duration-2)*2.5;
        this.rank=(this.stars+this.breaks*2)*100>=notes*105 && this.bestCombo>=24?"S":
          this.stars*10>=notes*7?"A":"B";
        this.score+=100+this.hearts*40;
      }
      this.onEvent?.(this.won?"win":"lose");
    }
  }
}
