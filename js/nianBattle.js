// Lantern square, zone 2. Every warning and its hit test use the same world
// geometry. Timers advance on the main combat tick, including freeze frames.
import { dist, walk, move, clamp } from "./world.js";
import { clearBreak } from "./impact.js";

const pi=Math.PI;
const moves=[
  ["aim","seek","claw","bloom"],
  ["ring","seek","claw","aim","bloom"],
  ["bloom","aim","seek","claw","ring","seek","aim"],
];
const copy={
  aim:["逐灯冲阵","靠近金色爆竹，引年兽瞄准"],
  lock:["冲锋锁定","横向闪开红线"],
  dash:["逐灯冲阵","避开冲锋路线"],
  claw:["横扫千军","绕到背后，或按 U 星反"],
  bloom:["梅落五福","走出梅花形落点"],
  ring:["金轮岁响","靠近年兽，圈心安全"],
  stomp:["回身踏春","立刻向外闪避"],
  seek:["追猎","留意年兽面朝的方向"],
  roar:["岁火重燃","年兽蓄力，暂时免伤"],
  open:["年兽破势","靠近按 Y 处决，或集中攻击"],
  rest:["收势","趁机反击"],
};
const tune=(n,seconds)=>seconds*(n.hard ? .87 : 1)*(1-.046*(n.phase-1));
export function prepareNian(boss,hero,hard=false) {
  // Use the same level, stats and difficulty snapshot as other bosses but
  // keep early saves viable without importing the campaign's novice HP cliff.
  const attack=hero.atk*hero.power;
  const life=Math.max(1200,attack*(hard?214:105));
  const max=Math.round(life*clamp(boss.dmg/(hero.max*.2),.9,1.23));
  const maxPoise=Math.round(boss.poiseMax*(hard?1.24:1.06));
  Object.assign(boss,{
    nian:true,displayName:"年兽",challenge:false,size:180,
    hp:max,max,poise:maxPoise,poiseMax:maxPoise,phase:1,face:-1,
    dmg:Math.round(Math.max(boss.dmg*.92,hero.max*.184)*(hard?1.33:1)),
    xpReward:0,coinReward:0,speed:hard?191:161
  });
  const n={
    boss,hard,phase:1,elapsed:0,breaks:0,finished:false,won:false,
    cursor:0,stun:0,action:"",progress:0,time:0,duration:0,
    label:"",hint:"",x:0,y:0,dx:0,dy:1,len:0,angle:0,r:0,inner:0,arc:0,
    half:hard?56:50,pole:{x:0,y:0,r:50},aligned:false,collided:false,
    petals:Array.from({length:6},()=>({x:0,y:0,r:0})),
    impact:{x:0,y:0,age:9,kind:"",r:0,angle:0,arc:0},
  };
  return n;
}

function set(n,action,duration) {
  n.action=action;
  n.label=copy[action][0];
  n.hint=copy[action][1];
  n.time=n.progress=0;
  n.duration=duration;
  n.boss.duration=duration;
  n.boss.mode=action==="aim"||action==="lock"?"rush":"nian";
  n.boss.wind=n.boss.rush=0;
  if(action==="aim"||action==="lock"||action==="claw"||action==="bloom"||action==="stomp"||action==="ring")
    n.boss.wind=duration;
  if(action==="dash") n.boss.rush=duration;
}
function flash(n,x,y,kind){
  const a=n.impact;
  a.x=x;a.y=y;a.age=0;a.kind=kind;
  a.r=n.r;a.angle=n.angle;a.arc=n.arc;
}
function face(o,p){
  if(Math.abs(p.x-o.x)>2) o.face=p.x>o.x?1:-1;
}

// Zone 2 is convex. Clip the end point, rather than drawing a warning
// beyond a wall or letting the charge slide off the displayed centerline.
function reach(o,dx,dy,len){
  let lo=0,hi=len;
  if(walk(2,o.x+dx*len,o.y+dy*len)) return len;
  for(let i=0;i<10;i++){
    const mid=(lo+hi)/2;
    if(walk(2,o.x+dx*mid,o.y+dy*mid)) lo=mid;
    else hi=mid;
  }
  return lo;
}
function placePole(n,p){
  const b=n.boss,a=Math.atan2(p.y-b.y,p.x-b.x);
  const distance=Math.min(435,Math.max(138,dist(b,p)-34));
  const offset=Math.min(.7,(n.hard?116:91)/distance);
  const sign=(n.cursor+n.phase)%2?1:-1;
  // At the rim, favour a reachable post on the player's side of the boss.
  let best=Infinity;
  for(let i=0;i<18;i++){
    const angle=a+(offset+.34*(i>>1))*(i%2?sign:-sign);
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const len=reach(b,dx,dy,distance+40)-40;
    if(len<112) continue;
    const x=b.x+len*dx,y=b.y+len*dy;
    const cost=Math.hypot(x-p.x,y-p.y)+i*.75;
    if(cost<best) {
      best=cost;n.pole.x=x;n.pole.y=y;
    }
  }
}
function aim(n,p){
  const b=n.boss;
  face(b,p);
  let dx=p.x-b.x,dy=p.y-b.y;
  const len=Math.hypot(dx,dy);
  dx=len>1?dx/len:b.face;
  dy=len>1?dy/len:0;
  const sx=n.pole.x-b.x,sy=n.pole.y-b.y;
  // A small snap zone rewards placing Lumi beside the post, even with
  // keyboard steering. Once locked, neither the line nor the post follows.
  n.aligned=dx*sx+dy*sy>0 && Math.abs(dx*sy-dy*sx)<=n.pole.r+12;
  if(n.aligned) {
    const d=Math.hypot(sx,sy);
    dx=sx/d;dy=sy/d;
  }
  n.x=b.x;n.y=b.y;n.dx=dx;n.dy=dy;
  n.angle=Math.atan2(dy,dx);
  n.len=reach(b,dx,dy,n.aligned?Math.hypot(sx,sy):665);
  n.hint=n.aligned?"爆竹已对准，等红线锁定":"靠近金色爆竹，引年兽瞄准";
}

function cast(g,id){
  const n=g.nian,b=n.boss,p=g.p;
  const phase=n.phase;
  face(b,p);
  n.x=b.x;n.y=b.y;n.angle=Math.atan2(p.y-b.y,p.x-b.x);
  n.inner=0;
  n.collided=false;
  if(id==="seek") {
    set(n,id,tune(n,1.95));
    return;
  }
  if(id==="aim") {
    placePole(n,p);
    set(n,id,tune(n,n.breaks?1.35:1.68));
    aim(n,p);
  } else if(id==="claw"){
    n.arc=(.38+.035*phase)*pi;
    n.r=n.hard?238:208;
    set(n,id,tune(n,.86));
  } else if(id==="ring") {
    n.inner=n.hard?102:115;
    n.r=n.hard?430:395;
    set(n,id,tune(n,1.19));
  } else if(id==="stomp") {
    n.r=n.hard?156:139;
    set(n,id,tune(n,.89));
  } else if(id==="bloom"){
    n.x=p.x;n.y=p.y;
    const r=n.hard?75:64;
    for(let i=0;i<n.petals.length;i++){
      const a=n.angle+i*2*pi/5;
      const radius=i===0?0:179;
      const f=n.petals[i];
      f.x=p.x+Math.cos(a)*radius;f.y=p.y+Math.sin(a)*radius;f.r=i?r:r+14;
    }
    set(n,id,tune(n,1.29));
  }
}
function next(g){
  const n=g.nian,list=moves[n.phase-1];
  let id=list[n.cursor++%list.length];
  const d=dist(n.boss,g.p);
  if(id==="seek" && d<=128) id=list[n.cursor++%list.length];
  // Camping at the far edge calls down fireworks instead of an empty swipe.
  if((id==="claw"&&d>195)||(id==="ring"&&d>392)) id="bloom";
  cast(g,id);
}
export function beginNian(g){next(g);}

export function finishNian(g,won){
  const n=g.nian;
  if(!n||n.finished) return;
  n.finished=true;n.won=won;
  n.boss.wind=n.boss.rush=0;
  n.progress=1;
  g.stop();
  g.shots.length=g.hazards.length=g.domains.length=0;
  if(won) g.emit("fx","pop",n.boss);
  g.emit("nianEnd",{won,hard:n.hard,elapsed:n.elapsed,breaks:n.breaks});
}
function floor(n) {
  return Math.floor(n.boss.max*(n.phase===1 ? .68 : n.phase===2 ? .34 : 0));
}
export function nianDamage(n,d,source){
  if(n.finished || n.action==="roar") return 0;
  const b=n.boss;
  let value=d;
  if(source==="execute") value+=b.max*(n.hard ? .033 : .05);
  else if(source!=="firecracker"){
    if(b.broken>0) value*=1.75;
    else if(n.hard && b.stun<=0 && source!=="parry" && source!=="afterimage")
      value*=.84;
  }
  // A well-aimed charge always opens the execution window, even at a
  // phase boundary. A follow-up strike can then start the next phase.
  const reserve=source==="firecracker" && n.phase!==3 ? 1 : 0;
  return Math.min(b.hp-floor(n)-reserve,Math.max(1,Math.round(value)));
}
export function checkNian(g){
  const n=g.nian,b=n.boss;
  if(n.finished) return;
  if(b.hp<=0) return finishNian(g,true);
  if(n.phase===3 || b.hp>floor(n)) return;
  b.phase=++n.phase;
  n.cursor=n.stun=b.stun=b.slow=b.frozen=0;
  clearBreak(b);
  b.resist=1.8;
  b.phaseInv=1.1;
  set(n,"roar",1.1);
  n.hint=n.phase===2?"二阶段 · 金轮内圈安全":"三阶段 · 金轮后迅速离开圈心";
  g.emit("fx","bossPhase"+n.phase,b);
}
function pop(g) {
  const n=g.nian,b=n.boss;
  n.breaks++;
  b.stun=b.broken=b.brokenMax=2;
  b.breakFlash=.45;b.executionReserved=false;b.poise=0;
  g.p.energy=Math.min(100,g.p.energy+20);
  set(n,"open",2);
  n.stun=2;
  n.label="爆竹破势";
  flash(n,n.pole.x,n.pole.y,"pop");
  g.emit("fx","rupture",b);
  g.damage(b,b.max*(n.hard ? .065 : .13),true,"firecracker");
}

// Exact same static shapes as the warning renderer, including the safe inner disc.
export function nianDanger(n,p){
  if(n.action==="bloom"){
    for(const f of n.petals) if(dist(p,f)<=f.r) return true;
    return false;
  }
  const d=dist(p,n);
  if(d>n.r || d<n.inner) return false;
  if(n.action==="claw"){
    const a=Math.atan2(p.y-n.y,p.x-n.x)-n.angle;
    return Math.cos(a)>=Math.cos(n.arc);
  }
  return n.action==="ring"||n.action==="stomp";
}
function dash(g){
  const n=g.nian,b=n.boss,p=g.p;
  const travelled=n.len*n.progress;
  b.x=n.x+n.dx*travelled;b.y=n.y+n.dy*travelled;
  if(n.aligned && dist(b,n.pole)<=n.pole.r) return pop(g);
  if(!n.collided && dist(b,p)<=n.half) {
    n.collided=true;
    g.hurt(Math.round(b.dmg*1.22),b);
    if(n.finished || n.action!=="dash") return;
  }
  if(n.progress>=1) set(n,"rest",tune(n,.87));
}
export function tickNian(g,dt){
  const n=g.nian,b=n.boss,p=g.p;
  if(n.finished) return;
  const id=n.action;
  if(b.stun>0 && id!=="roar"){
    if(id!=="open" || b.stun>n.duration+.01) set(n,"open",b.stun);
    n.stun=b.stun;
    n.progress=clamp(1-b.stun/n.duration,0,1);
    if(!b.broken) {
      n.label="短暂失衡";n.hint="趁机追击";
    }
    return;
  }
  if(id==="open"){n.stun=0;set(n,"rest",.21);return;}
  n.time=Math.min(n.duration,n.time+dt);
  n.progress=n.time/n.duration;
  if(b.wind) b.wind=Math.max(0,n.duration-n.time);
  if(b.rush) b.rush=Math.max(0,n.duration-n.time);
  if(id==="seek"){
    const d=dist(b,p);
    face(b,p);
    if(d<=119)return next(g);
    const ds=dt*b.speed*(b.slow>0 ? .68 : 1);
    move(2,b,(p.x-b.x)*ds/d,(p.y-b.y)*ds/d);
  }
  if(id==="aim") aim(n,p);
  if(id==="dash") return dash(g);
  if(n.progress<1)return;
  if(id==="aim"){
    set(n,"lock",tune(n,.79));
    if(n.aligned) n.hint="已瞄准爆竹 · 横向闪开";
    return;
  }
  if(id==="lock"){
    set(n,"dash",Math.max(.12,n.len/(n.hard?960:805)));
    g.emit("fx","rush",b);
    return;
  }
  if(id==="roar" || id==="rest" || id==="seek"){
    b.phaseInv=0;
    return next(g);
  }
  flash(n,n.x,n.y,id);
  if(nianDanger(n,p)){
    g.hurt(Math.round(b.dmg*(id==="claw"?1:1.09)),b);
    if(n.finished||n.action!==id) return;
  }
  if(id==="ring" && n.phase===3)return cast(g,"stomp");
  set(n,"rest",tune(n,.67));
}
