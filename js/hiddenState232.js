// Progress inside one visit deliberately stays local. Only the two successful
// milestones survive a retreat. In particular a rematch can't award either twice.
export const secretNames=["萤月水帘洞","千年神木庭","遗忘星神殿"];
export const heirlooms=["月泉珠","神木心叶","暮星羽"];
export const guides=[3,1,2];
export const keys232=["cave232","tree232","temple232"];
export const embers=[1,2,0];
export const lamps=["月","日","星"];
export const targets=[1,2,0];
const gold=[180,240,360],mineral=[12,16,24];
const {min,max,hypot}=Math;
export const clamp232=(x,m,M)=>min(max(m,x),M);
export const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);

export function reward232(s,id,chest=false){
 const v=s.veil232,bit=1<<id,key=chest?"relics":"cleared";
 if(!Number.isInteger(id)||id<0||id>2||!(v.opened&bit)||v[key]&bit||chest&&!(v.cleared&bit))return "";
 v[key]|=bit;
 if(chest){
  s.ore+=mineral[id];
  return "收藏「"+heirlooms[id]+"」　·　星矿 +"+mineral[id];
 }
 s.coins+=gold[id];
 return "首通「"+secretNames[id]+"」　·　金币 +"+gold[id];
}

export function newVisit232(id,v){
 const open=!!(v.cleared&(1<<id));
 return {
  id,count:open?3:0,ready:open,bridge:open?1:0,
  // A quarter turn diverts a waterfall. Caught water locks its vane.
  flow:open?[...targets]:[0,0,2],seen:open?7:0,lit:open?7:0
 };
}
export function turnVane(q,i){
 if(q.id!==0||q.ready||i<0||i>2||q.flow[i]===targets[i])return false;
 q.flow[i]=(q.flow[i]+1)%4;
 if(q.flow[i]===targets[i])q.count++;
 return true;
}
export function greetWisp(q,i){
 if(q.id!==1||i<0||i>2||i!==q.count||!(q.seen&(1<<i)))return false;
 q.count++;
 return true;
}
export function lightLamp(q,i){
 if(q.id!==2||q.count===3||i<0||i>2||q.lit&(1<<i))return false;
 if(i!==embers[q.count]){
  // An incorrect offering snuffs just one preceding flame.
  if(q.count>0)q.lit&=~(1<<embers[--q.count]);
  return false;
 }
 q.count++;q.lit|=1<<i;return true;
}

export const bridge={west:1000,east:1224,y:553,half:47};
export const stairs={base:490,top:345,start:758,end:948};
export function stairX(y){
 const {base,top,start,end}=stairs;
 return start+(end-start)*clamp232((base-y)/(base-top),0,1);
}
// Resolve to the same floor as the rendered bridge, even during a dash.
export function walk232(q,p,x,y){
 x=clamp232(x,87,1444);
 if(q.id===0){
  const b=bridge;
  if(q.bridge<1)x=min(x,b.west);
  else if(x>b.west&&x<b.east){
   if(Math.abs(p.y-b.y)>b.half)x=p.x<=b.west?b.west:b.east;
   else y=clamp232(y,b.y-b.half,b.y+b.half);
  }
 }
 if(q.id===1){
  y=clamp232(y,stairs.top,733);
  if(y<stairs.base){
   if(p.y>=stairs.base&&Math.abs(p.x-stairs.start)>86)y=stairs.base;
   else{
    x+=stairX(y)-stairX(p.y);
    const center=stairX(y);
    x=clamp232(x,center-76,center+76);
   }
  }
 }else y=clamp232(y,429,733);
 p.x=x;p.y=y;
}

// A separate five-heart trial. This deliberately doesn't touch the adventure's
// health, equipment or cooldowns. Drawing and hit tests read the same geometry.
export const cast232=["蚀星落","长夜断空","晦月之环"];
export function challenge232(){
 return {x:772,y:530,max:104,hp:104,hearts:5,ward:0,skill:0,cut:0,flash:0,
  round:0,phase:1,next:1.6,cast:0,impact:0,kind:0,cx:0,cy:0,r:0,inner:0,span:0};
}
export function threatened232(f,p){
 const d=f.kind===1?Math.abs(p.y-f.cy):hypot(p.x-f.cx,p.y-f.cy);
 return d<=f.r&&d>=f.inner;
}
export function strike232(f,p,skill=false){
 if(f.hp<=0||!f.hearts||p.dash>0||(skill?f.skill:f.cut)>0)return 0;
 if(skill)f.skill=5.8;else f.cut=.39;
 if(!skill&&distance(f,p)>248)return -1;
 const dmg=skill?14:4;
 f.flash=.17;f.hp=max(0,f.hp-dmg);
 return dmg;
}
export function pulse232(f,p,h){
 if(!f.hearts||!f.hp)return "";
 f.ward=max(0,f.ward-h);f.skill=max(0,f.skill-h);f.cut=max(0,f.cut-h);
 f.flash=max(0,f.flash-h);f.impact=max(0,f.impact-h);
 if(f.cast>0){
  f.cast=max(0,f.cast-h);
  if(f.cast>0)return "";
  f.impact=.33;
  if(p.dash>0||f.ward>0||!threatened232(f,p))return "safe";
  f.hearts--;f.ward=1;
  return f.hearts?"hit":"down";
 }
 const phase=f.hp>70?1:f.hp>35?2:3;
 if(phase!==f.phase){f.phase=phase;f.round=f.phase-1;}
 if((f.next-=h)>0)return "";
 f.kind=f.round++%f.phase;
 f.span=f.cast=1.28-f.phase*.14;
 f.next=1.05-f.phase*.16;
 f.cx=f.kind===2?f.x:p.x;
 f.cy=f.kind===2?f.y:p.y;
 f.r=f.kind===2?465:f.kind===1?69:121+f.phase*13;
 f.inner=f.kind===2?98:0;
 return "wind";
}
