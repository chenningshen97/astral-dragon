// All motion and secondary beats advance on the 120 Hz simulation clock.
// Projectile ownership and melee snapshots never cross rooms or save slots.
import { WEAPONS, arsenalState } from "./arsenal.js";
import { dist, move, walk, toward } from "./world.js";
import { giant, visible, cancelFollow } from "./impact.js";
import { clearDodge } from "./combat.js";

const {min,max,abs,hypot,round,atan2}=Math;
const speed=[1,1.39,.94,.95];
const reach=[0,129,263,424];
const power=[
  null, [.54,.64,.71,.79,1.24], [1.18,1.25,1.55,1.53,2.35], [1,1.17,1.3,1.46,2.02]
];
const ready=m=>m.hp>0&&!(m.phaseInv>0||m.spawnInv>0);
export function initArms(s){
  return {...arsenalState(s.arsenal),skillCd:0,evolve:0,switchCd:0,queue:-1,
    linkWindow:0,link:0,guard:0,buffSerial:-1,mult:1,spin:0,flip:0,air:0,
    // Fixed pools: eight concurrent bolts and two late blade returns suffice
    // even with the highest attack speed, and sixteen independent light accents.
    bolts:Array.from({length:8},()=>({life:0})),deferred:[{left:0},{left:0}],
    blooms:Array.from({length:16},()=>({life:0})),idx:0,
    skill:{life:0},nextPet:0,drift:0};
}
function bloom(p,kind,x,y,span,angle=0,size=1,weapon=p.ars.weapon){
  const a=p.ars,v=a.blooms[a.idx++&15];
  v.life=v.span=span;v.kind=kind;v.x=x;v.y=y;v.angle=angle;v.size=size;v.weapon=weapon;
}
export function equipForm(g,w){
  const p=g.p,a=p.ars;
  if(!Number.isInteger(w)||!WEAPONS[w]||p.dragonForm||p.charging||p.cast||p.art||p.bossDive||p.follow==="execute")return false;
  if(g.arena?.lesson){g.note("试炼使用星剑，离开后恢复武器");return false;}
  if(w===a.weapon){a.queue=-1;return false;}
  if((p.hit&&p.attack)||a.switchCd>0){a.queue=w;return true;}
  const air=p.follow==="air";
  if(!air){
    p.attack=0;p.hit=false;p.returnPending=false;p.chargeRelease=0;
    p.dodgeComboTimer=0;
  }
  if(air||a.linkWindow>0){
    a.link=1.15;a.linkWindow=0;
    if(!air)p.chain=max(p.chain,.36);
  } else p.chain=0;
  a.queue=-1;a.weapon=w;a.switchCd=.22;a.flip=.32;
  p.drawn=1;p.peace=0;
  if(!g.arena&&!g.nian){
    g.s.arsenal=arsenalState(a);
    g.save();
  }
  bloom(p,0,p.x,p.y,.36,0,a.link?1.15:.8,w);
  g.emit("fx","unsheathe",p);
  g.note((a.link?"连携 · ":"")+WEAPONS[w].name+"　K · "+WEAPONS[w].skill);
  return true;
}
// A switch made after a real hit empowers one swing (not one victim).
// A parry is a separate one-use riposte. Stacking cannot exceed 1.7x.
export function disciplineHit(g,m,source,d,meta){
  const p=g.p,a=p.ars;
  if(!a||!d||!ready(m))return d;
  const sky=source==="aircut"||source==="plunge";
  if(!(source==="sword"||sky))return d;
  const serial=meta?.swingSerial??g.swingSerial;
  if(a.buffSerial!==serial){
    a.buffSerial=serial;
    a.mult=1+(a.link>0?.32:0)+(a.guard>0?.38:0);
    if(a.mult>1){
      bloom(p,6,m.x,m.y-.3*m.size,.34,atan2(m.y-p.y,m.x-p.x),a.mult*.8,meta?.form??a.weapon);
      a.link=a.guard=0;
    }
    if(sky&&a.weapon){
      a.air=.25;
      bloom(p,a.weapon,m.x,m.y-(p.airLift||0),.25,atan2(m.y-p.y,m.x-p.x),.86);
    }
  }
  a.linkWindow=.8;
  const aerial=!sky?1:source==="plunge"?(a.weapon===2?1.43:1):a.weapon===1?1.35:1;
  if(sky&&a.weapon===3)m.slow=max(m.slow||0,2.25);
  return round(d*a.mult*aerial);
}
export function rewardGuard(p){
  p.ars.guard=2;
  bloom(p,6,p.x,p.y,.42,-1.1,1.45);
}
export function evolveCub(g){
  if(g.s.nian.bond<90)return;
  const p=g.p,a=p.ars;
  a.evolve=10;a.nextPet=1.3;
  bloom(p,4,p.x,p.y,.54,0,1.2,4);
  g.note("焰冠真身 · 十秒追火");
}
function target(g,dir,range){
  const p=g.p;
  let best=null,rank=1e7;
  for(const m of g.mobs){
    if(!ready(m))continue;
    const dx=m.x-p.x,dy=m.y-p.y,r=hypot(dx,dy);
    if(r>range+m.size*.2)continue;
    const dot=(dx*dir.x+dy*dir.y)/(r||1);
    const k=r-88*dot-(m.type===7?90:0);
    if(k<rank&&visible(g.s.zone,p,m)){rank=k;best=m;}
  }
  return best;
}
export function adaptSwing(g){
  const p=g.p,w=p.ars.weapon;
  if(!w)return;
  p.atkSpeed*=speed[w];
  p.attack=p.total=p.total/speed[w];
  p.chain=p.total+.46;
  p.preciseWindow/=speed[w];
  if(w===3){
    p.step=0;
    if(!p.focus||!visible(g.s.zone,p,p.focus)){
      const m=target(g,p.dir,reach[3]);
      if(m){p.focus=m;p.aim=toward(p,m);}
    }
  } else if(w===2)p.step*=.5;
  else p.step*=1.07;
}
function bolt(g,tar,w,power,origin,serial,critical,dir,beat,offset=0){
  const p=g.p;
  const b=p.ars.bolts.find(b=>b.life<=0);
  if(!b)return;
  b.weapon=w;b.x=origin.x;b.y=origin.y;b.damage=power;
  b.life=b.span=w===4?.46:.49;
  const theta=atan2(dir.y,dir.x)+offset;
  b.dx=Math.cos(theta);b.dy=Math.sin(theta);
  b.speed=w===4?900:995;b.age=0;b.target=tar;
  b.beat=beat;b.serial=serial;b.crit=critical;
}
function tickBolt(g,b,dt){
  const m=b.target;
  if(readyTarget(g,m)){
    const dx=m.x-b.x,dy=m.y-b.y,r=hypot(dx,dy)||1;
    const steer=min(1,dt*24);
    b.dx+=(dx/r-b.dx)*steer;b.dy+=(dy/r-b.dy)*steer;
    const s=hypot(b.dx,b.dy)||1;
    b.dx/=s;b.dy/=s;
  }
  b.life-=dt;b.age+=dt;
  const steps=Math.ceil(b.speed*dt/5),dl=b.speed*dt/steps;
  for(let k=0;k<steps;k++){
    b.x+=b.dx*dl;b.y+=b.dy*dl;
    if(!walk(g.s.zone,b.x,b.y)){b.life=0;return;}
    for(const o of g.mobs){
      if(!ready(o)||dist(o,b)>12+.19*o.size||!visible(g.s.zone,b,o))continue;
      b.life=0;
      const pet=b.weapon===4;
      g.damage(o,b.damage,b.crit,pet?"pet":"sword",b.beat===1?18:0,
        {swingSerial:b.serial,beat:b.beat,form:b.weapon,weight:b.crit?3:1,
         knockMult:.45,finisher:b.beat===4,hitStun:.12});
      bloom(g.p,6,o.x,o.y,.23,atan2(b.dy,b.dx),pet?.62:.87,b.weapon);
      return;
    }
  }
}
const readyTarget=(g,m)=>!!m&&ready(m)&&g.mobs.includes(m);

export function formStrike(g,st){
  const p=g.p,w=p.ars.weapon,k=p.combo;
  const crit=p.buff>0||k===4||!!p.precise||(st.critRate>0&&Math.random()<st.critRate);
  const value=st.atk*power[w][k]*(p.buff>0?2:p.precise?1.35:crit&&k!==4?st.critMult||1.4:1)*
    (k===4?1+(st.talents?.finisherDmgBonus||0):1);
  const ang=atan2(p.aim.y,p.aim.x),serial=g.swingSerial;
  p.hit=false;
  g.emit("fx","formCut",p);
  bloom(p,w,p.x,p.y,w===2?.27:.23,ang,k===4?1.22:1,w);
  if(w===3){
    const aim=readyTarget(g,p.focus)?p.focus:target(g,p.aim,reach[3]);
    bolt(g,aim,w,max(1,round(value)),p,serial,crit,p.aim,k);
    if(k===4){
      for(const o of g.mobs){
        if(o===aim||!ready(o)||dist(o,p)>reach[3]||!visible(g.s.zone,p,o))continue;
        bolt(g,o,w,max(1,round(value*.6)),p,serial,crit,toward(p,o),k,.25);
        break;
      }
    }
    p.buff=0;
    return;
  }
  const radius=reach[w]+(k===4?24:0);
  let connected=false;
  for(let i=g.mobs.length-1;i>=0;i--){
    const m=g.mobs[i];
    if(!m||!ready(m))continue;
    const dx=m.x-p.x,dy=m.y-p.y,parallel=dx*p.aim.x+dy*p.aim.y;
    const r=hypot(dx,dy);
    if(r>radius+.24*m.size)continue;
    if(w===1){
      if(k!==3&&k!==4&&parallel<-.46*r)continue;
    }else if(parallel< -12||abs(dx*p.aim.y-dy*p.aim.x)>32+.22*m.size+(k===4?22:0))continue;
    if(!visible(g.s.zone,p,m))continue;
    const tip=w===2&&r>162;
    g.damage(m,max(1,round(value*(tip?1.4:1))),crit,"sword",k===1?19:0,
      {form:w,beat:k,swingSerial:serial,weight:w===2?3:1,counter:!!p.buff,precise:p.precise,
        knockMult:w===1?.28:1,hitStun:w===1?.105:.19,finisher:k===4});
    if(st.talents?.sunderBonus&&m.hp>0){m.sunder=4.5;m.sunderAmp=st.talents.sunderBonus;}
    if(tip)bloom(p,6,m.x,m.y,.28,ang,.92);
    connected=true;
  }
  if(connected&&w===1){
    const b=p.ars.deferred.find(o=>!o.left);
    if(b){b.left=.07;b.x=p.x;b.y=p.y;b.serial=serial;b.dmg=max(1,round(value*.79));b.ang=ang;b.radius=radius;}
  }
  if(connected)p.buff=0;
}

export function beginTechnique(g,w,st,dir){
  const p=g.p,a=p.ars,b=a.skill;
  if(p.skill>0||b.life>0||p.cast||p.dash||p.follow||p.charging||p.art||p.dragonForm||p.flying)return false;
  if(w===4)p.buddy.air=0;
  const m=target(g,dir&&hypot(dir.x,dir.y)>.15?dir:p.dir,w===3?433:352);
  const aim=m&&dist(m,p)>0?toward(p,m):p.dir;
  g.stop();cancelFollow(p);clearDodge(p);
  p.attack=p.chain=p.bufferSkill=g.buf=0;
  p.hit=p.timed=p.enhanced=false;p.queuedArt=null;
  p.aim=aim;
  if(abs(aim.x)>.1)p.face=Math.sign(aim.x);
  p.cast=w===4?0:w===1?.5:.39;
  if(w!==4){
    if(st.talents?.reflowEnergy>0)p.energy=min(100,p.energy+st.talents.reflowEnergy);
    if(st.talents?.enchantMult>0)p.enchantTimer=6;
  }
  p.inv=max(p.inv,w===3?.18:.32);
  p.skill=a.skillCd=w===4?4:st.cool;
  b.weapon=w;b.age=0;b.index=0;b.span=b.life=w===3?1.86:w===2?.48:.59;
  b.x=w===3&&m?m.x:p.x;b.y=w===3&&m?m.y:p.y;
  b.dx=aim.x;b.dy=aim.y;
  b.dmg=st.atk*st.power*(w===4&&a.evolve>0?1.38:1);
  g.swingSerial++;
  g.note(w===4?"踏焰冲击":WEAPONS[w].skill);
  g.emit("fx",w===4?"bellCall":"formCut",p);
  return true;
}
const windows=[null,[.073,.198,.343],[.188],[.16,.59,1.02,1.45],[.27]];
function technique(g,b,dt){
  const p=g.p,w=b.weapon;
  const next=windows[w][b.index];
  b.life-=dt;b.age+=dt;
  if(w===4){
    if(!p.mounted){b.life=0;return;}
    if(b.age<=.27)move(g.s.zone,p,b.dx*dt*735,b.dy*dt*735);
    b.x=p.x;b.y=p.y;
  }
  if(w===1){b.x=p.x;b.y=p.y;}
  if(next===undefined||b.age<next)return;
  b.index++;
  const close=b.index===windows[w].length;
  const r=w===1?179:w===2?356:w===3?135:163;
  const value=w===1?(close?2.15:1.45):w===2?5.5:w===3?1.25:3.8;
  bloom(p,w,b.x,b.y,.32,atan2(b.dy,b.dx)+ (w===1?(b.index-2)*1.15:0),r/(w===2?263:w===1?129:124),w);
  g.emit("fx",w===4?"bellBloom":"formBeat",p,w);
  for(let i=g.mobs.length-1;i>=0;i--){
    const m=g.mobs[i];
    if(!m||!ready(m)||dist(m,b)>r+.2*m.size||!visible(g.s.zone,b,m))continue;
    if(w===2){
      const dx=m.x-b.x,dy=m.y-b.y;
      if(dx*b.dx+dy*b.dy< -18||abs(dx*b.dy-dy*b.dx)>63+m.size*.22)continue;
    }
    g.damage(m,max(1,round(b.dmg*value)),close,w===4?"pet":w===2?"pierce":"spell",0,
      {weight:close?3:1,finisher:close,knockMult:w===2?.94:.14});
    if(m.hp<=0)continue;
    if(w===3)m.slow=max(m.slow||0,1.28);
    if((w===3||w===1&&close)&&!giant(m)&&m.type!==7){
      const f=toward(m,b);
      m.knock=0;
      const d=min(32,dist(m,b)*.36);
      move(g.s.zone,m,f.x*d,f.y*d);
    }
  }
}

export function tickForms(g,dt,st){
  const p=g.p,a=p.ars;
  a.switchCd=max(0,a.switchCd-dt);a.flip=max(0,a.flip-dt);
  a.guard=max(0,a.guard-dt);a.link=max(0,a.link-dt);
  a.evolve=max(0,a.evolve-dt);a.air=max(0,a.air-dt);
  a.linkWindow=max(0,a.linkWindow-dt);a.skillCd=p.skill;
  if(a.queue!==-1&&!a.switchCd&&(!p.hit||!p.attack)){
    const w=a.queue;a.queue=-1;equipForm(g,w);
  }
  for(const v of a.blooms)if(v.life>0)v.life=max(0,v.life-dt);
  if(a.skill.life>0)technique(g,a.skill,dt);
  for(const b of a.bolts)if(b.life>0)tickBolt(g,b,dt);
  for(const b of a.deferred){
    if(!b.left)continue;
    b.left=max(0,b.left-dt);
    if(b.left)continue;
    bloom(p,1,b.x,b.y,.18,b.ang+Math.PI*.5,.98);
    for(let i=g.mobs.length-1;i>=0;i--){
      const m=g.mobs[i];
      if(m?.hitMeta?.swingSerial===b.serial&&ready(m)&&dist(m,b)<b.radius+62&&visible(g.s.zone,b,m))
        g.damage(m,b.dmg,false,"echo",0,{swingSerial:b.serial,knockMult:.14});
    }
  }
  if(a.evolve>0){
    if(!g.s.nian.follow||g.arena||g.nian||g.trial||g.parade||g.evoTrial){a.evolve=0;return;}
    a.nextPet-=dt;
    if(a.nextPet<=0){
      a.nextPet=1.45;
      const m=target(g,p.dir,340);
      if(m){
        const origin=g.cub||p;
        bolt(g,m,4,max(1,round(st.atk*st.power*.86)),origin,g.swingSerial,false,toward(origin,m),-1);
        g.emit("fx","bellStep",origin);
      }
    }
  }
}
export function crownHit(g,m,d,source,meta){
  const b=m.parts;
  if(!b||!d||m.coreShield||m.phaseInv>0||m.nightSeal||m.tutor)return d;
  const heavy=source==="charge"||source==="pierce"||source==="parry"||source==="execute"||source==="nova"||meta?.finisher;
  if(!heavy&&source!=="sword"&&source!=="spell")return d;
  const p=g.p;
  // The crystal follows its head telegraph, even while the body turns.
  const facing=m.wind>0&&m.aim?(p.x-m.x)*m.aim.x+(p.y-m.y)*m.aim.y>=0:(p.x-m.x)*m.face<=0;
  const horn=source==="parry"||heavy&&facing;
  const charge=source==="parry"||source==="execute"?3:heavy?2:1;
  const key=horn?"horn":"mail";
  if(b[key]>0){
    b[key]=max(0,b[key]-charge);
    if(!b[key]){
      bloom(p,8,m.x+(horn?-1:0)*m.size*.21*m.face,m.y-m.size*(horn?.77:.34),.54,-1.16,1.3,2);
      g.emit("fx","shieldBreak",m);
      g.note(horn?"断角 · 星弹缺口扩大，弹速减缓":"碎甲 · 正面减伤崩解，伤害 +18%");
    }
  }
  return b.mail?d:round(d*1.18);
}
export function finale(p){
  const a=p.ars;
  bloom(p,9,p.x,p.y,.88,atan2(p.dir.y,p.dir.x),1,a.weapon);
}
