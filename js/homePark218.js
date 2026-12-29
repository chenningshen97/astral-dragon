// Local actors use walk-space units. Their clocks are stepped by Estate.step
// alongside Lumi, and stay paused during menus. No actor is written to a save.
import {FOUR,stageArt,spiritAction,advanceTravel} from "./spirits217.js";
import {caller218,callingNames} from "./homeNest218.js";
import {day21} from "./calendar21.js";
import {locations,walkable} from "./estateMap.js";
import {sound} from "./audio.js";

const {max,min,hypot,sin,cos,abs,sign}=Math;
const stride=[87,67,89,52],speeds=[90,129,104,58];
const clamp=(x,a,b)=>min(b,max(a,x));

function resident(s,i,old){
  const bed=s.cottage.refuge.beds[i],v=s.spirits.pack[i];
  const w=[82,97,111][stageArt(v)];
  return Object.assign(old||{
    id:"kin:"+i,i,name:FOUR[i].nick,x:bed.x,y:bed.y-10,ax:bed.x,ay:bed.y-10,turn:i<2?1:-1,
    time:i*3,pace:0,phase:0,vx:0,vy:0,nap:false,action:0,treat:0,heart:0,land:0,depth:bed.y,
  },{v,w,h:w*.91,bed});
}
export function refreshPark(e){
  const old=e.pack218||[];
  e.pack218=[];
  for(let i=0;i<4;i++){
    if(!e.s.spirits?.pack[i].owned)continue;
    e.pack218.push(resident(e.s,i,old.find(v=>v.i===i)));
  }
  // A shy, unbound visitor invites new players to meet the other guardians.
  // Visitors are never eligible for meals, nests or automatic fetch rewards.
  e.visiting218=null;
  if(!e.pack218.length){
    const i=(day21(e.s)-1)%4;
    const o=resident(e.s,i);
    Object.assign(o,{x:405,y:312,ax:405,ay:339,depth:312,w:108,h:88,tag:true,wild:true,name:FOUR[i].nick+" · 初遇"});
    e.visiting218=o;
  }
  e.sorted218=e.pack218.slice();
  if(e.visiting218)e.sorted218.push(e.visiting218);
  e.sorted218.sort((a,b)=>a.depth-b.depth);
  e.nests218=e.s.cottage.refuge.beds.map((b,i)=>({id:"den:"+i,i,bed:b,x:b.x,y:b.y,h:b.level===3?106:61,
    w:108,name:FOUR[i].nick+"的小窝",ax:b.x,ay:b.y+31})).filter(b=>b.bed.level);
  e.nests218.sort((a,b)=>a.y-b.y);
  if(e.ball218&&!e.pack218.includes(e.ball218.pet))e.ball218=null;
}
export function toss218(e,x,y){
  if(!e.pack218?.length)return e.say("先去竹亭结缘，再抛出花球吧。");
  if(e.ball218)return;
  const p=e.p;
  if(!Number.isFinite(x)||!Number.isFinite(y)||hypot(p.x-x,p.y-y)<60){
    x=p.x+(p.x>450?-258:258);y=p.y-122;
  }
  x=clamp(x,90,810);y=clamp(y,236,491);
  // A single listener runs toward a throw. A short rest lets a slower pet
  // get the next turn instead of letting the tiger collect every ball.
  let pet,dist=Infinity;
  for(const a of e.pack218){
    const cost=hypot(x-a.x,y-a.y)+a.action*45+(a.i===e.lastCatch218?280:0);
    if(cost<dist){pet=a;dist=cost;}
  }
  e.stop();e.room.rig.triggerGesture("playStarlight");
  pet.action=0;pet.nap=false;
  e.ball218={pet,x,y,ox:p.x,oy:p.y-45,t:0,carry:false};
  sound(610,.17,.023,1.32);
}
function chase(e,a,b,dt){
  b.t+=dt;
  const p=e.p;
  if(!b.carry&&b.t>.46&&hypot(a.x-b.x,a.y-b.y)<12){
    b.carry=true;a.land=.45;
    sound(849,.15,.017,1.42);
  }
  if(!b.carry)return;
  if(hypot(a.x-p.x,a.y-p.y)<78){
    a.action=1.48;a.heart=1.26;
    e.lastCatch218=a.i;e.ball218=null;e.room.rig.triggerGesture("lookPet");
    const reward=spiritAction(e.s,a.i,"pet");
    if(reward)e.commit();
    e.say(reward||a.name+" 把花球放回你手心。");
    sound(785,.16,.018,1.5);
  }
}
export function tickPark(e,dt,distance=0){
  advanceTravel(e.s,dt,distance);
  const p=e.p;
  // Alternate playmates after every lap. Chase, touch noses, then curl up
  // together. A toy, a visitor, a click or bad weather takes priority.
  const n=e.pack218.length;
  const social=n>=2&&!e.reduced&&!e.ball218&&!e.sky.night&&e.sky.weather!=="storm";
  e.playClock219=social?((e.playClock219||0)+dt)%(29*n):0;
  const cycle=e.playClock219%29,offset=Math.floor(e.playClock219/29);
  for(let j=0;j<n;j++){
    const a=e.pack218[j];
    a.gesture219="";a.partner219=-1;
    a.time+=dt;
    a.heart=max(0,a.heart-dt);a.treat=max(0,a.treat-dt);a.action=max(0,a.action-dt);a.land=max(0,a.land-dt);
    const i=a.i,bed=a.bed,t=a.time;
    if(e.ball218?.pet===a)chase(e,a,e.ball218,dt);
    const ball=e.ball218?.pet===a?e.ball218:null;
    const sleep=!a.action&&!ball&&(e.sky.night||e.sky.weather==="storm"&&bed.level>0);
    const goal=e.target===a||e.target?.id==="den:"+i;
    let x=bed.x,y=bed.y-(bed.level?15:0),pace=speeds[i];
    if(ball){
      x=ball.carry?p.x:ball.x;y=ball.carry?p.y:ball.y;
      pace=ball.carry?302:239+i*17;
    }else if(!sleep&&!a.action){
      const phase=(t+2*i)%19;
      if(phase<11){
        // Four favourite haunts: stream, clearing, pavilion roof, pond.
        if(i===0){x=141+58*sin(.87*t);y=215+27*cos(1.1*t);}
        if(i===1){x=335+116*sin(1.1*t);y=383+57*cos(.74*t);}
        if(i===2){x=517+94*cos(.74*t);y=173+26*sin(1.49*t);}
        if(i===3){x=700+42*cos(.69*t);y=365+26*sin(.93*t);}
      }else if(phase<16){
        x=bed.x+49*cos(t*.69);y=bed.y+25*sin(t*.97);
      }
    }
    const slot=(j+offset)%n,peer=slot^1;
    let together=false;
    if(social&&cycle>=3.6&&cycle<22&&peer<n&&!goal&&!a.action){
      const b=e.pack218[(peer+n-offset)%n];
      if(!b.action&&e.target!==b&&e.target?.id!=="den:"+b.i){
        a.partner219=b.i;
        const side=slot%2?-1:1,base=slot<2?300:610,ground=slot<2?311:380;
        if(cycle<12){
          // Follow a single path one half-turn apart, with a playful hop
          // at each crossing. Both footfall rates remain distance based.
          const rot=(cycle-3.6)*(Math.PI*4/8.4);
          x=base+side*102*cos(rot);y=ground+side*53*sin(rot);
          pace=188;a.gesture219="play";
          if(!a.land&&abs(cos(rot))<.009)a.land=.45;
        }else{
          together=true;
          x=base+side*(a.w+b.w)*.173;y=ground+side*3;
          pace=135;
          if(hypot(a.x-b.x,a.y-b.y)<80){
            if(cycle<17){
              if(!a.heart&&side===1)a.heart=1.25;
              a.gesture219="stroke";
            }else a.gesture219="nap";
          }
        }
      }
    }
    if(e.reduced&&!ball){x=bed.x;y=bed.y-13;}
    let dx=x-a.x,dy=y-a.y;
    const d=hypot(dx,dy);
    if(d>2){const n=min(d*4,pace)/d;dx*=n;dy*=n;}else dx=dy=0;
    if(!sleep&&!ball){
      for(const b of e.pack218)if(a!==b&&(!together||a.partner219!==b.i)){
        const q=hypot(a.x-b.x,(a.y-b.y)*1.56);
        if(q<85&&q>0){dx+=(a.x-b.x)/q*(85-q)*3;dy+=(a.y-b.y)/q*(85-q)*3;}
      }
    }
    if(goal||a.action){dx=dy=0;}
    const blend=1-Math.exp(-13*dt);
    a.vx+=(dx-a.vx)*blend;a.vy+=(dy-a.vy)*blend;
    if(goal){a.vx=a.vy=0;}
    a.x=clamp(a.x+dt*a.vx,62,838);a.y=clamp(a.y+dt*a.vy,143,542);
    if(together&&d<10)a.turn=slot%2?1:-1;
    else if(abs(a.vx)>10)a.turn=sign(a.vx);
    else if(d<8||a.action)a.turn=a.x<p.x?1:-1;
    const v=hypot(a.vx,a.vy);
    a.pace=min(1,v/92);
    a.phase=(a.phase+v*dt/stride[i])%1;
    a.nap=(sleep||a.gesture219==="nap")&&d<6;
    a.ax=a.x;a.ay=max(155,a.y);
    a.depth=a.y+(a.nap?26:0);
  }
  // At most four items. Stabilize equal foot heights without per-frame arrays.
  const order=e.sorted218;
  for(let i=1;i<order.length;i++){
    let j=i;const item=order[i];
    while(j>0&&order[j-1].depth>item.depth){order[j]=order[j-1];j--;}
    order[j]=item;
  }
}
export function syncVisitor(e){
  if(e.area!=="room")return;
  const id=caller218(e.s);
  if(id===e.visitor218?.face||id<0&&!e.visitor218)return;
  if(e.visitor218){
    const o=e.visitor218;
    for(const [list,item] of [[e.list,o],[e.props,o.layer],[e.guests,o]]){
      const i=list.indexOf(item);
      if(i>=0)list.splice(i,1);
    }
    if(e.target===o)e.halt();
    o.tagButton?.remove?.();
    e.labels=e.labels.filter(l=>l.o!==o);
    e.visitor218=null;
  }
  if(id<0)return;
  const x=335,y=427,reduced=e.reduced;
  const o={id:"caller",name:callingNames[id],face:id,w:76,h:id?85:113,x,y,ax:x,ay:y,tag:true,solid:0,
    layer:{fixed:21,y},home:{ax:x,ay:y},stride:0,bounce:0,wait:.45,left:false,
    path:[],choice:0,rooms:e.list.filter(s=>["room","rest:fire","echoes","kitchen","use:chair","use:desk"].includes(s.id))};
  // The door remains accessible if a returning player moved a chair since
  // yesterday. Visitors share the guest pathfinder and freeze when clicked.
  if(reduced||!walkable("room",e.list,x,y)){
    const [u,v]=locations.room.spawn;o.x=o.ax=u+80;o.y=o.ay=v;
    if(!walkable("room",e.list,o.x,o.y))o.x=o.ax=u;
    o.layer.y=o.y;
  }
  e.visitor218=o;
  e.list.push(o);e.props.push(o.layer);
  e.props.sort((a,b)=>a.y-b.y);
  if(!reduced&&o.rooms.length)e.guests.push(o);
  const b=document.createElement("button");
  b.dataset.action="home:walk:caller";b.dataset.kind="guest";b.textContent=o.name+" · 来访";
  if(e.s.cottage.refuge.lastGuest!==day21(e.s))b.classList.add("new");
  e.signs.append(b);o.tagButton=b;e.labels.push({o,b});
}
