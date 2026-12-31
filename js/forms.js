// All motion and secondary beats advance on the 120 Hz simulation clock.
// Projectile ownership and melee snapshots never cross rooms or save slots.
import { WEAPONS, arsenalState } from "./arsenal.js";
import { dist, move, walk, toward } from "./world.js";
import { giant, visible, cancelFollow } from "./impact.js";
import { clearDodge,chargeTierFor,CHARGE_MULT } from "./combat.js";

const {min,max,abs,hypot,round,atan2}=Math;
const speed=[1,1.39,.94,.95,1.12,.70];
const reach=[0,129,263,424,185,192];
const power=[
  null, [.54,.64,.71,.79,1.24], [1.18,1.25,1.55,1.53,2.35], [1,1.17,1.3,1.46,2.02],
  [.87,.98,1.19,1.29,2.16], [1.61,1.93,2.07,2.28,3.34]
];
const ready=m=>m.hp>0&&!(m.phaseInv>0||m.spawnInv>0);
export function initArms(s){
  return {...arsenalState(s.arsenal),skillCd:0,evolve:0,switchCd:0,queue:-1,
    linkWindow:0,link:0,guard:0,buffSerial:-1,mult:1,spin:0,flip:0,air:0,
    // Fixed pools: eight concurrent bolts and two late blade returns suffice
    // even with the highest attack speed, and sixteen independent light accents.
    bolts:Array.from({length:8},()=>({life:0,trail:new Float32Array(24),samples:0,head:0,tail:0})),deferred:[{left:0},{left:0}],
    blooms:Array.from({length:16},()=>({life:0})),idx:0,
    skill:{life:0},nextPet:0,drift:0};
}
// Technique and paint ID 4 belongs to the mount. Keep saved form IDs contiguous.
const paintId=w=>w>=4?w+1:w;
function bloom(p,kind,x,y,span,angle=0,size=1,weapon=paintId(p.ars.weapon),pulse=0,tier=0){
  const a=p.ars,v=a.blooms[a.idx++&15];
  v.life=v.span=span;v.kind=kind;v.x=x;v.y=y;v.angle=angle;v.size=size;v.weapon=weapon;
  // A cut must not inherit orientation, rank or charge from a later swing.
  v.beat=p.combo||0;v.rank=p.tier?.rank||0;v.pulse=pulse;v.tier=tier;
  v.precise=!!(tier&&p.exactCharge);
  return v;
}
export function equipForm(g,w){
  if(g.flow241?.cast)return false;
  const p=g.p,a=p.ars;
  if(!Number.isInteger(w)||!WEAPONS[w]||p.dragonForm||p.charging||p.cast||p.art||p.bossDive||p.follow==="execute")return false;
  if(g.arena?.lesson){g.note("试炼使用指定武器，离开后恢复武器");return false;}
  if(w===a.weapon){a.queue=-1;return false;}
  if((p.hit&&p.attack)||a.switchCd>0){a.queue=w;return true;}
  const air=p.follow==="air";
  if(!air){
    p.attack=0;p.hit=false;p.returnPending=false;p.chargeRelease=0;
    p.dodgeComboTimer=0;
  }
  a.hammer219=w===5&&(air||p.launchTarget?.launch>0)?g.time+1.75:0;
  a.relayForm220=-1;
  if(air||a.linkWindow>0){
    a.relayForm220=w;a.relayEnd220=g.time+1.15;a.relaySerial220=g.swingSerial;
    a.link=1.15;a.linkWindow=0;
    if(!air)p.chain=max(p.chain,.36);
  } else {a.link=0;p.chain=0;}
  a.queue=-1;a.weapon=w;a.switchCd=.22;a.flip=.32;
  g.flow241?.sync();
  p.drawn=1;p.peace=0;
  if(!g.arena&&!g.nian){
    g.s.arsenal=arsenalState(a);
    g.save();
  }
  bloom(p,0,p.x,p.y,.36,0,a.link?1.15:.8,paintId(w));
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
  if(!(source==="sword"||source==="charge"||sky))return d;
  if(meta?.form!=null&&meta.form!==a.weapon)return d;
  const serial=meta?.swingSerial??g.swingSerial;
  if(a.buffSerial!==serial){
    a.buffSerial=serial;
    a.mult=1+(a.link>0?.32:0)+(a.guard>0?.38:0);
    if(a.mult>1){
      bloom(p,6,m.x,m.y-.3*m.size,.34,atan2(m.y-p.y,m.x-p.x),a.mult*.8,paintId(meta?.form??a.weapon));
      a.link=a.guard=0;
    }
    if(sky&&a.weapon){
      a.air=.25;
      bloom(p,a.weapon===5?12:paintId(a.weapon),m.x,m.y-(p.airLift||0),.25,atan2(m.y-p.y,m.x-p.x),.86);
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
  else if(w===4)p.step*=1.25;
  else if(w===5)p.step*=.68;
  else p.step*=1.07;
}
function bolt(g,tar,w,power,origin,serial,critical,dir,beat,offset=0){
  const p=g.p;
  const b=p.ars.bolts.find(b=>b.life<=0);
  if(!b)return;
  b.head=b.samples=b.tail=0;
  b.weapon=w;b.x=origin.x;b.y=origin.y;b.damage=power;
  b.life=b.span=w===4?.46:.49;
  const theta=atan2(dir.y,dir.x)+offset;
  b.dx=Math.cos(theta);b.dy=Math.sin(theta);
  b.speed=w===4?900:995;b.age=0;b.target=tar;
  b.beat=beat;b.serial=serial;b.crit=critical;
}
function tickBolt(g,b,dt){
  // Sample before steering. Stamps use the actual simulated path, including
  // the rise/fall of the projectile, irrespective of the monitor refresh rate.
  const k=b.head*2;
  b.trail[k]=b.x;
  b.trail[k+1]=b.y-38-15*Math.sin(Math.PI*b.age/b.span);
  b.head=(b.head+1)%12;
  b.samples=min(12,b.samples+1);b.tail=.091;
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
  const dance=w===1?g.flow241?.weave:null;
  const value=st.atk*power[w][k]*(p.buff>0?2:p.precise?1.35:crit&&k!==4?st.critMult||1.4:1)*
    (k===4?1+(st.talents?.finisherDmgBonus||0):1)*
    (dance&&dance.id===g.swingSerial?dance.boost245:1);
  const ang=atan2(p.aim.y,p.aim.x),serial=g.swingSerial;
  p.hit=false;
  g.emit("fx","formCut",p);
  bloom(p,w===5?12:paintId(w),p.x,p.y,w===2?.27:w===5?.39:.23,ang,k===4?1.22:1);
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
    }else if(w===4||w===5){
      if(parallel<r*(w===4?-.08:k===4?-.86:-.36))continue;
    }else if(parallel< -12||abs(dx*p.aim.y-dy*p.aim.x)>32+.22*m.size+(k===4?22:0))continue;
    if(!visible(g.s.zone,p,m))continue;
    const tip=w===2&&r>162;
    g.damage(m,max(1,round(value*(tip?1.4:1))),crit,"sword",k===1?19:0,
      {form:w,beat:k,swingSerial:serial,weight:w===5?4:w===2?3:w===4?2:1,counter:!!p.buff,precise:p.precise,
        knockMult:w===1?.28:w===5?1.48:1,hitStun:w===1?.105:w===5?.31:.19,finisher:k===4});
    if(st.talents?.sunderBonus&&m.hp>0){m.sunder=4.5;m.sunderAmp=st.talents.sunderBonus;}
    if(tip)bloom(p,6,m.x,m.y,.28,ang,.92);
    connected=true;
  }
  if(connected&&w===1){
    const b=p.ars.deferred.find(o=>!o.left);
    if(b){b.left=.07;b.x=p.x;b.y=p.y;b.serial=serial;b.dmg=max(1,round(value*.79));b.ang=ang;b.radius=radius;b.beat=k;}
  }
  if(connected)p.buff=0;
}

export function beginTechnique(g,w,st,dir){
  const p=g.p,a=p.ars,b=a.skill;
  if(p.skill>0||b.life>0||p.cast||p.dash||p.follow||p.charging||p.art||p.dragonForm||p.flying)return false;
  if(w===4&&!p.mounted)w=5;
  else if(w===5)w=6;
  if(w===4)p.buddy.air=0;
  const m=target(g,dir&&hypot(dir.x,dir.y)>.15?dir:p.dir,w===3?433:352);
  const aim=m&&dist(m,p)>0?toward(p,m):p.dir;
  g.stop();cancelFollow(p);clearDodge(p);
  p.attack=p.chain=p.bufferSkill=g.buf=0;
  p.hit=p.timed=p.enhanced=false;p.queuedArt=null;
  p.aim=aim;
  if(abs(aim.x)>.1)p.face=Math.sign(aim.x);
  p.cast=w===4?0:w===1?.5:w===5?.53:w===6?.66:.39;
  if(w!==4){
    if(st.talents?.reflowEnergy>0)p.energy=min(100,p.energy+st.talents.reflowEnergy);
    if(st.talents?.enchantMult>0)p.enchantTimer=6;
  }
  if(w===5){
    p.counterAnim=0;
    b.counter=0;
  }else if(w!==6)p.inv=max(p.inv,w===3?.18:.32);
  p.skill=a.skillCd=g.kSpan241=(w===4?4:st.cool)*1.15;
  b.weapon=w;b.age=0;b.index=0;b.span=b.life=w===3?1.86:w===2?.48:w===6?.86:.59;
  b.x=w===3&&m?m.x:p.x;b.y=w===3&&m?m.y:p.y;
  b.dx=aim.x;b.dy=aim.y;
  b.dmg=1.35*st.atk*st.power*(w===4&&a.evolve>0?1.38:1);
  g.swingSerial++;
  g.note(w===4?"踏焰冲击":WEAPONS[p.ars.weapon].skill);
  g.emit("fx",w===4?"bellCall":"formCut",p);
  return true;
}
const windows=[null,[.073,.198,.343],[.188],[.16,.59,1.02,1.45],[.27],[.205,.341],[.419,.602]];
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
  if(w>=5){
    if(p.dash&&!b.index){b.life=p.cast=0;return;}
    if(w===5&&b.age>.175&&b.age<=.296){
      move(g.s.zone,p,b.dx*dt*1170,b.dy*dt*1170);
      p.inv=max(p.inv,.10);
    }
    if(w===6&&!b.index){
      if(b.age>=.23)move(g.s.zone,p,b.dx*dt*320,b.dy*dt*320);
      b.x=p.x;b.y=p.y;
    }
  }
  if(next===undefined||b.age<next)return;
  b.index++;
  const close=b.index===windows[w].length;
  if(w>=5){
    const riposte=w===5&&b.counter;
    const factor=w===5?(close?1.25:3.5)*(riposte?1.7:1):close?2.18:4.17;
    crescent(g,w,b,max(1,round(b.dmg*factor)),w===5?317:close?252:164,
      close,w===5?0:2,riposte,false);
    return;
  }
  const r=w===1?179:w===2?356:w===3?135:163;
  const value=w===1?(close?2.15:1.45):w===2?5.5:w===3?1.25:3.8;
  bloom(p,w,b.x,b.y,.32,atan2(b.dy,b.dx)+ (w===1?(b.index-2)*1.15:0),r/(w===2?263:w===1?129:124),w,b.index);
  g.emit("fx",w===4?"bellBloom":"formBeat",p,w);
  for(let i=g.mobs.length-1;i>=0;i--){
    const m=g.mobs[i];
    if(!m||!ready(m)||dist(m,b)>r+.2*m.size||!visible(g.s.zone,b,m))continue;
    if(w===2){
      const dx=m.x-b.x,dy=m.y-b.y;
      if(dx*b.dx+dy*b.dy< -18||abs(dx*b.dy-dy*b.dx)>63+m.size*.22)continue;
    }
    g.damage(m,max(1,round(b.dmg*value)),close,w===4?"pet":w===2?"pierce":"spell",0,
      {form:w,weight:close?3:1,finisher:close,knockMult:w===2?.94:.14});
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
  for(const b of a.bolts){
    if(b.life>0)tickBolt(g,b,dt);
    else if(b.tail>0)b.tail=max(0,b.tail-dt);
  }
  for(const b of a.deferred){
    if(!b.left)continue;
    b.left=max(0,b.left-dt);
    if(b.left)continue;
    bloom(p,1,b.x,b.y,.18,b.ang,.98,1,-1).beat=b.beat;
    for(let i=g.mobs.length-1;i>=0;i--){
      const m=g.mobs[i];
      if(m?.hitMeta?.swingSerial===b.serial&&ready(m)&&dist(m,b)<b.radius+62&&visible(g.s.zone,b,m))
        g.damage(m,b.dmg,false,"echo",0,{swingSerial:b.serial,form:1,beat:b.beat,knockMult:.14});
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
  // Cut the exposed outer wing with a side/rear heavy. Keep the new
  // part separate so old horn/mail encounters stay compatible.
  if(m.type===3&&heavy&&m.wing221!==0&&(!facing||abs(p.y-m.y)>abs(p.x-m.x))){
    m.wing221=max(0,(m.wing221??6)-charge);
    if(!m.wing221){
      m.shedWing222=g.time;
      bloom(p,8,m.x+.24*m.face*m.size,m.y-.66*m.size,.59,-1.25,1.4,2);
      g.emit("fx","shieldBreak",m);
      g.note("裂翼 · 星龙冲刺减速，处决增伤");
    }
  }
  const key=horn?"horn":"mail";
  if(b[key]>0){
    b[key]=max(0,b[key]-charge);
    if(!b[key]){
      if(horn)m.shedHorn222=g.time;else m.shedMail222=g.time;
      bloom(p,8,m.x+(horn?-1:0)*m.size*.21*m.face,m.y-m.size*(horn?.77:.34),.54,-1.16,1.3,2);
      g.emit("fx","shieldBreak",m);
      g.note(horn?"断角 · 星弹缺口扩大，弹速减缓":"碎甲 · 正面减伤崩解，伤害 +18%");
    }
  }
  return b.mail?d:round(d*1.18);
}
export function finale(p){
  const a=p.ars;
  bloom(p,9,p.x,p.y,.88,atan2(p.dir.y,p.dir.x),1,paintId(a.weapon));
}

// The strike snapshots a direction. Later cuts keep the same origin even
// when the leading foot has moved to the far side of the target.
function crescent(g,w,b,value,r,follow,tier,counter,charged){
  const p=g.p,katana=w===5,crit=follow||counter||tier>=2;
  const angle=atan2(b.dy,b.dx);
  bloom(p,katana?10:11,b.x,b.y,katana?.33:.53,angle,r/(katana?320:220),w,follow?2:1,charged?tier:0);
  g.emit("fx","formBeat",p,w-1);
  for(let i=g.mobs.length-1;i>=0;i--){
    const m=g.mobs[i];
    if(!m||!ready(m)||dist(m,b)>r+.22*m.size||!visible(g.s.zone,b,m))continue;
    const x=m.x-b.x,y=m.y-b.y;
    if(katana){
      if(x*b.dx+y*b.dy< -20||abs(x*b.dy-y*b.dx)>(counter?94:53)+m.size*.22)continue;
    }else if(!charged&&follow&&dist(m,b)<86)continue;
    else if(charged&&x*b.dx+y*b.dy<-.24*dist(m,b))continue;
    const src=charged?"charge":katana?"pierce":"spell";
    g.damage(m,value,crit,src,katana?0:14,{form:w-1,finisher:follow||tier===3,
      weight:katana?3:4,chargeTier:tier,counter:!!counter,knockMult:katana?.31:1.32,
      swingSerial:g.swingSerial,hitStun:katana?.15:.35});
    if(!katana&&m.hp>0&&m.hitMeta?.swingSerial===g.swingSerial){
      m.sunder=4;m.sunderAmp=max(m.sunderAmp||0,.22);
    }
  }
}
export function release21(g,dir,st){
  const p=g.p,tier=chargeTierFor(p.charge);
  p.charging=false;p.charge=p.chargeTier=0;
  if(!tier){g.buf=.205;return false;}
  const w=paintId(p.ars.weapon),katana=w===5;
  const norm=dir?hypot(dir.x,dir.y):0;
  const m=norm>.2?null:target(g,p.dir,340);
  const aim=norm>.2?{x:dir.x/norm,y:dir.y/norm}:m&&dist(m,p)>.1?toward(p,m):p.dir;
  p.aim=aim;
  if(abs(aim.x)>.1)p.face=Math.sign(aim.x);
  p.combo=4;p.atkSpeed=1;p.attack=p.total=katana?.26:.39;
  p.hit=false;p.timed=false;g.buf=0;p.chargeRelease=p.attack+.02;
  p.chain=.6;g.swingSerial++;
  const radius=katana?208+tier*47:137+tier*35;
  const value=round(CHARGE_MULT[tier]*st.atk*st.power*(katana?1.07:1.38)*(p.buff?1.5:1));
  const b={x:p.x,y:p.y,dx:aim.x,dy:aim.y};
  crescent(g,w,b,value,radius,false,tier,p.buff>0,true);
  if(katana){
    const distStep=p.ars.branch220===2||p.ars.branch220===-1?0:(34+tier*35)/24;
    for(let j=0;j<24;j++)move(g.s.zone,p,b.dx*distStep,b.dy*distStep);
    p.inv=max(p.inv,.18);
    if(p.exactCharge){
      for(const m of g.mobs){
        if(m.hp<=0||m.hitMeta?.swingSerial!==g.swingSerial||m.hitMeta.source!=="charge")continue;
        const q=g.echo2.delayed[g.echo2.dx++%g.echo2.delayed.length];
        q.x=m.x;q.y=m.y;q.m=m;q.power=max(1,round(value*.49));q.element=0;q.life=q.span=.32;
      }
    }
  }
  p.buff=0;
  return true;
}
