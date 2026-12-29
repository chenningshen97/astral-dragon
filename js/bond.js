import {cubClass} from "./spirits217.js";
import {visible} from "./impact.js";
import {care, pairMult, travelCare} from "./cubCare.js";
import {CUB_NAMES, MAX_BOND, petCub} from "./nian.js";

export const PAIR_RANGE=360, PAIR_RADIUS=137, PAIR_CD=18;
export const liveCub=g=>!!(g.s.nian?.wins&&g.s.nian.follow&&!g.arena&&!g.nian&&!g.ko);
function idle(p){
  return !(p.flying||p.dragonForm||p.follow||p.attack||p.dash||p.charging||p.cast||p.art||p.flash||p.bossDive||p.queuedArt||p.shield>0);
}
export function buddyState(){
  return {pose:"",age:0,face:1,pace:0,quiet:0,ride:0,step:0,rain:0,air:0,rest:0,alt:0,
    burst:null,prevX:0,prevY:0};
}
export function cancelPose(p,dismount=true){
  if(!p.buddy)return;
  p.buddy.pose="";
  p.buddy.quiet=0;
  if(dismount){p.mounted=false;p.buddy.alt=p.buddy.air=0;}
}
function targetIn(g,range,clear=false){
  let best=null,d2=range*range;
  for(const m of g.mobs){
    if(m.hp<=0||m.phaseInv>0||m.spawnInv>0)continue;
    const d=(m.x-g.p.x)**2+(m.y-g.p.y)**2;
    if(d<=d2&&(!clear||visible(g.s.zone,g.p,m))){best=m;d2=d;}
  }
  return best;
}
function call(g,kind){
  const p=g.p,b=p.buddy;
  g.stop();
  b.pose=kind;b.age=0;b.quiet=0;
  b.face=g.cub&&Math.abs(g.cub.x-p.x)>12?Math.sign(g.cub.x-p.x):p.face||1;
  p.face=b.face;
  b.prevX=p.x;b.prevY=p.y;
}
export function commandCub(g,op,st){
  const p=g.p,a=g.s.nian,b=p.buddy;
  const no=msg=>{g.note(msg);return false;};
  if(!a?.wins)return no("小镇按 F3，赢得守岁之战就能结缘小年兽");
  if(!liveCub(g))return no(!a.follow?"按 F4，邀请小年兽一起出发":"此处不能呼唤小年兽");
  if(op==="ride"&&p.mounted){cancelPose(p);return true;}
  if(g.parade||g.trial||g.evoTrial)return no("请先结束当前活动");
  if(op==="pair"){
    if(a.bond<30)return no("亲密度达到 30 解锁「铃火同心」");
    if(a.pairCd>0||b.burst)return no("铃火同心　·　"+Math.ceil(a.pairCd)+" 秒");
    if(p.dragonForm||p.flying||p.bossDive||p.cast||p.follow)return no("落地后再合击");
    const target=targetIn(g,PAIR_RANGE,true);
    if(!target)return no("靠近敌人再合击");
    cancelPose(p);
    const power=st.atk*st.power*(a.bond>=90?1.18:1)*pairMult(a);
    b.burst={age:0,x:target.x,y:target.y,ox:p.x,oy:p.y,fromX:g.cub?.x??p.x,fromY:g.cub?.y??p.y,power,beats:0,target};
    a.pairCd=PAIR_CD;
    care(a,"strike");
    g.emit("fx","bellCall",p);
    g.note(CUB_NAMES[a.name]+"　·　铃火同心");
    return true;
  }
  if(!idle(p)||b.burst)return no("请先收招或落地");
  if(op==="ride"){
    if(a.bond<MAX_BOND)return no("亲密度达到 90 解锁骑乘");
    cancelPose(p);
    p.mounted=true;b.ride=0;b.step=0;b.pace=0;
    b.prevX=p.x;b.prevY=p.y;
    g.emit("fx","bellCall",p);
    return true;
  }
  if(op!=="cuddle")return false;
  if(targetIn(g,250))return no("远离敌人，再和它玩耍");
  if(b.pose){cancelPose(p);return true;}
  if(p.run||p.dash||p.streak)return no("站稳后按 1 抱抱它");
  p.mounted=false;
  call(g,"hug");
  return true;
}
function tickStrike(g,b,dt){
  const q=b.burst;
  q.age+=dt;
  // Follow until the first paw strike. The blossom stays planted where it hit.
  if(!q.beats && q.target.hp>0 && Math.hypot(q.target.x-q.ox,q.target.y-q.oy)<=PAIR_RANGE+35){
    q.x=q.target.x;q.y=q.target.y;
  }
  if(q.beats<2 && q.age>=(q.beats?.64:.33)){
    const finish=++q.beats===2;
    const radius=finish?PAIR_RADIUS:89;
    for(let j=g.mobs.length-1;j>=0;j--){
      const m=g.mobs[j];
      if(!m||m.hp<=0||m.phaseInv>0||m.spawnInv>0||Math.hypot(m.x-q.x,m.y-q.y)>radius||!visible(g.s.zone,q,m))continue;
      g.damage(m,Math.round(q.power*(finish?2.25:1.35)),false,"pet",0,{spiritForce:!finish&&cubClass(g.s)===0?24:0});
    }
    g.emit("fx",finish?"bellBloom":"bellStep",q);
  }
  if(q.age>=1.24)b.burst=null;
}
export function tickBuddy(g,dt,input,sky){
  const p=g.p,b=p.buddy,a=g.s.nian;
  if(!b)return;
  b.rest=Math.max(0,b.rest-dt);
  b.air=Math.max(0,b.air-dt);
  b.alt+=((b.air>0?1:0)-b.alt)*(1-Math.exp(-10*dt));
  if(!liveCub(g)||g.parade||g.trial||g.evoTrial){
    if(b.pose||p.mounted||b.burst){cancelPose(p);b.burst=null;}
    return;
  }
  const intent=!!(input.x||input.y||input.attack||g.path.length);
  travelCare(a,dt,p.run,p.mounted);
  if(b.burst){tickStrike(g,b,dt);return;}
  if(p.mounted){
    if(input.attack||g.buf>0||!idle(p)){cancelPose(p);return;}
    b.ride+=dt;
    const dist=Math.hypot(p.x-b.prevX,p.y-b.prevY);
    b.prevX=p.x;b.prevY=p.y;
    b.step=(b.step+Math.min(dist,7)/115)%1;
    b.pace+= (Math.min(1,dist/(305*dt||1))-b.pace)*(1-Math.exp(-dt*22));
    return;
  }
  const wet=sky.weather==="rain"||sky.weather==="storm";
  if(!wet)b.rain=0;
  const free=!intent&&!p.run&&idle(p)&&!p.streak;
  if(!free){cancelPose(p,false);return;}
  b.quiet+=dt;
  if(b.pose){
    const prev=b.age;
    b.age+=dt;
    const hiding=b.pose==="cover";
    if(hiding&&!wet||targetIn(g,205)){cancelPose(p);return;}
    if(prev<.86&&b.age>=.86){
      care(a,hiding?"shelter":"hug");
      if(!hiding&&!a.petted){
        const xp=petCub(a);
        if(xp)g.note("第一次摸头　·　亲密 +"+xp);
        g.emit("save");
      }
      g.emit("fx","bellPet",p);
    }
    if(b.age>=(hiding?8.4:4.25)){
      cancelPose(p,false);b.rain=12;
    }
    return;
  }
  b.rain=Math.max(0,b.rain-dt);
  if(wet&&b.quiet>2.3&&!b.rain&&!targetIn(g,285)){
    call(g,"cover");
  }else if(!wet&&b.quiet>17&&g.cub?.play?.mode==="idle"&&!targetIn(g,330)&&!g.visit2){
    // A quiet greeting is interruptible by any movement or attack.
    call(g,"hug");
  }
}
