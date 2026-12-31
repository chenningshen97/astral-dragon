import {huntHit} from "./eclipse218.js";
import {cloudProc} from "./cloudCompanion217.js";
// Two bounded tapes. Capture slots never alias the take being played back.
// A contact remembers a location, not an enemy reference. Moving out can dodge a replay.
import {stats} from "./story.js";
import {dist,move} from "./world.js";
import {visible} from "./impact.js";

const {min,max,round,ceil}=Math;
const STEP=1/30, FRAMES=122, NOTES=128;
const slots=n=>Array.from({length:n},()=>({}));
const tape=()=>({frames:slots(FRAMES),notes:slots(NOTES),f:0,n:0});
export function makeRecording(){
  return {age:0,interval:0,cool:0,live:tape(),take:tape(),actor:null,shadow:{},
    summon:0,twin:0,combo:0,blood:0,sigil:0,seal:0,moon:0,
    anim:slots(24),ix:0,delayed:slots(12),dx:0};
}
export const TREES=[
 ["极限连斩","风","精准接招增伤 32%","终段后追风刃","精准时缩短武技冷却"],
 ["格挡反击","冰","反击增伤 45%","星反时回复生命","反击引爆冰刃"],
 ["高速刺杀","暗","背击增伤 36%","背击重置闪避","背击留下迟发刀痕"],
 ["吸血狂舞","火","近战吸取生命","终段回复 12 龙息","低血时伤害提升 35%"],
 ["破甲贯穿","风","枪尖额外增伤 20%","枪尖削弱护甲 4 秒","贯穿后追加风刺"],
 ["雷霆枪阵","雷","刺击附加雷印","终段落下惊雷","雷光连锁近敌"],
 ["元素爆发","冰","法术施加冰印","元素反应额外增伤","触发反应时回能"],
 ["召唤控制","暗","召出夜星跟随攻击","星击延缓目标","强化夜星连击"],
 ["水月一闪","冰","精准蓄力追加冰痕","拔刀施加冻结减速","居合反击重置闪避"],
 ["雷切","雷","冲锋武技落雷","反击回复 9 龙息","雷光斩击邻敌"],
 ["裂地","火","重击追加地火","命中时削甲","蓄力二段额外爆裂"],
 ["不动","风","重击后获得护盾","巨剑命中回复生命","迎击时治疗翻倍"]
];
export const ELEMENTS=["冰","火","雷","风","暗"];
export const HUES=["#99edff","#ff9164","#d6a6ff","#79ffcc","#b3a0ff"];
const ELEMENT_OF=[3,0,4,1,3,2,0,4,0,2,1,3];
const casts = new Set(["sword","charge","pierce","spell","frost","parry","execute","plunge","aircut","airRaid","breath","swordwave","nova","foxCombo","duet"]);

function frame(g,r){
  const a=r.live,o=a.frames[a.f++%FRAMES],p=g.p;
  o.t=r.age;o.x=p.x;o.y=p.y;o.face=p.face;
  o.weapon=p.ars.weapon;o.z=(p.airLift||0)+(p.flyHeight||0);
  o.dash=!!p.dash;o.cut=!!(p.attack||p.cast||p.charging||p.art);
  o.walk=p.run;o.beat=p.combo||0;o.angle=Math.atan2(p.aim?.y??p.dir.y,p.aim?.x??p.dir.x);
  o.prog=p.attack&&p.total?1-p.attack/p.total:0;
  o.dir=p.dir.y<-.65?8:p.dir.y>.65?4:0;
}
export function castEcho(g){
  const r=g.echo2;
  if(!r||g.ko||g.nian||g.crossing||g.run199?.choices||g.arena?.lesson)return false;
  if(r.cool>0){g.note("时之回响 · "+ceil(r.cool)+" 秒");return false;}
  if(r.live.f<3){g.note("再走几步，留下你的影子");return false;}
  frame(g,r);
  const swap=r.take;r.take=r.live;r.live=swap;r.live.f=r.live.n=0;
  const a=r.take;
  r.end=r.age;
  r.play=max(a.frames[max(0,a.f-FRAMES)%FRAMES].t,r.age-4);
  r.fi=max(0,a.f-FRAMES);r.ni=max(0,a.n-NOTES);
  while(r.ni<a.n&&a.notes[r.ni%NOTES].t<r.play-1e-6)r.ni++;
  r.actor=r.shadow;r.cool=g.duel||g.inCombat()?16:5;
  g.emit("fx","bellCall",g.p);
  play(g,r,0);
  g.note("时之回响 · 旧影重现");
  return true;
}
function play(g,r,dt){
  const a=r.take;
  if(r.play>=r.end){r.actor=null;return;}
  r.play=min(r.end,r.play+dt);
  while(r.fi<a.f-1&&a.frames[(r.fi+1)%FRAMES].t<=r.play)r.fi++;
  const l=a.frames[r.fi%FRAMES],h=a.frames[min(r.fi+1,a.f-1)%FRAMES],k=min(1,(r.play-l.t)/max(.00001,h.t-l.t));
  const o=r.actor;
  o.x=l.x+k*(h.x-l.x);o.y=l.y+k*(h.y-l.y);o.z=l.z+(h.z-l.z)*k;
  o.face=l.face;o.angle=l.angle;o.cut=l.cut;o.walk=l.walk;o.beat=l.beat;
  o.progress=l.prog;o.dir=l.dir;o.weapon=l.weapon;o.dash=l.dash;
  while(r.ni<a.n){
    const note=a.notes[r.ni%NOTES];
    if(note.t>r.play)break;
    r.ni++;
    flare(g,note,"",3,note.weight*19+28);
    let enemy=null,best=Infinity;
    for(const m of g.mobs){
      if(m.hp<=0)continue;
      const range=dist(m,note);
      if(range<best&&range<51+.23*m.size&&visible(g.s.zone,note,m)){best=range;enemy=m;}
    }
    if(enemy)g.damage(enemy,note.power,false,"echo");
  }
}
// Buffs and skill reactions share a small, overwrite-oldest visual queue.
export function flare(g,o,label,element,size=85){
  const r=g.echo2,b=r.anim[r.ix++%r.anim.length];
  b.x=o.x;b.y=o.y;b.text=label;b.color=HUES[element];b.life=b.span=label?.81:.36;
  b.size=size;b.rot=r.ix*2.39996;
}
function queue(g,m,d,e,delay=.21){
  const r=g.echo2,b=r.delayed[r.dx++%r.delayed.length];
  b.m=m;b.x=m.x;b.y=m.y;b.power=max(1,round(d));b.element=e;b.life=b.span=delay;
}
function heal(g,f){
  const s=g.s,cap=stats(s).max,before=s.hp;
  if(before<=0)return;
  s.hp=min(cap,s.hp+ceil(cap*f));
  if(s.hp>before)g.emit("fx","heal",g.p,s.hp-before);
}
function absorb(g,m,ele,tree,rank){
  const r=g.echo2;
  const last=m.infused;
  const reaction=m.infusedUntil>r.age && last!==ele;
  m.infusedUntil=r.age+4;m.infused=ele;
  if(!reaction)return 1;
  let f=1.24,label;
  if(ele===4||last===4){
    label="蚀月";m.sunder=4;m.sunderAmp=.19;
  }else if(ele===3||last===3){
    label="扩散";
    for(const o of g.mobs)if(o!==m&&o.hp>0&&dist(o,m)<180)queue(g,o,stats(g.s).atk*.86,3);
  }else if(ele===2||last===2){
    label="雷缚";m.slow=max(m.slow||0,2.6);
    if(m.type!==8&&m.type!==3)m.stun=max(m.stun||0,.76);
  }else {label="融霜";f=1.72;}
  if(tree===6&&rank>=2){
    f+=.35;
    if(rank===3)g.p.energy=min(100,g.p.energy+8);
  }
  flare(g,m,label,ele);
  return f;
}
export function duelHit(g,m,d,source,meta){
  if(m.duel?.eclipse)d=huntHit(g,m,d,source,meta);
  const r=g.echo2,b=g.s.sky?.battle,p=g.p;
  if(!r||!b||d<=0||g.nian||g.arena?.lesson||!casts.has(source))return d;
  const w=meta?.form??p.ars.weapon,tree=2*w+b.path[w],rank=b.ranks[tree];
  const rear=m.duel?.boss ? (p.x-m.x)*m.duel.fx+(p.y-m.y)*m.duel.fy<-15 : (p.x-m.x)*m.face>10;
  if(m.duel&&rear)d*=1.17;
  if(m.duel?.boss&&m.broken)d*=1.28;
  const thrust=source==="pierce"||meta?.slot241===0&&(w===2||w===4);
  const chill=source==="frost"||w===3&&meta?.slot241===1;
  const draw=source==="charge"||w===4&&meta?.slot241===3&&meta.finisher;
  const strong=meta?.finisher||source==="parry"||source==="charge"||source==="plunge";
  const counter=source==="parry"||meta?.counter;
  if(rank>0&&source!=="duet"){
    switch(tree){
      case 0:
        if(meta?.precise){d*=1.32;if(rank===3)p.skill=max(0,p.skill-.55);}
        if(rank>=2&&strong)queue(g,m,d*.36,3);
        break;
      case 1:
        if(counter){
          d*=1.45;
          if(rank>=2&&!r.blood){r.blood=.9;heal(g,.065);}
          if(rank===3)queue(g,m,d*.5,0);
        }
        break;
      case 2:
        if(rear){
          d*=1.36;
          if(rank>=2&&!r.twin){p.cool=0;p.dashCharges=max(1,p.dashCharges||0);r.twin=1.45;}
          if(rank===3)queue(g,m,d*.48,4,.33);
        }
        break;
      case 3:
        if(!r.blood){r.blood=.44;heal(g,.024);}
        if(rank>=2&&strong&&r.twirl!==g.swingSerial){p.energy=min(100,p.energy+12);r.twirl=g.swingSerial;}
        if(rank===3&&g.s.hp<stats(g.s).max*.4)d*=1.35;
        break;
      case 4:
        if(dist(p,m)>=162){
          d*=1.2;
          if(rank>=2){m.sunder=4;m.sunderAmp=.22;}
        }
        if(rank===3&&thrust)queue(g,m,d*.35,3);
        break;
      case 5:
        if(rank>=2&&strong){
          queue(g,m,d*.45,2);
          if(rank===3)for(const o of g.mobs)if(o!==m&&o.hp>0&&dist(o,m)<240)queue(g,o,d*.34,2,.34);
        }
        break;
      case 7:
        if(!r.summon){
          r.summon=1.1;
          queue(g,m,stats(g.s).atk*1.3,4,.32);
          if(rank>=2)m.slow=1.5;
          if(rank===3)queue(g,m,stats(g.s).atk,4,.56);
        }
        break;
      case 8:
        if(draw&&(meta?.finisher||p.exactCharge))queue(g,m,d*.38,0);
        if(rank>=2&&draw)m.slow=max(m.slow||0,2);
        if(rank>=3&&counter){p.cool=0;p.dashCharges=max(1,p.dashCharges||0);}
        break;
      case 9:
        if(thrust){
          queue(g,m,d*.24,2,.12);
          if(rank>=3)for(const o of g.mobs)if(o!==m&&o.hp>0&&dist(o,m)<226)queue(g,o,d*.33,2);
        }
        if(counter&&rank>=2&&!r.sigil){p.energy=min(100,p.energy+9);r.sigil=.67;}
        break;
      case 10:
        if(strong){
          queue(g,m,d*.16,1,.25);
          if(rank>=2){m.sunder=4;m.sunderAmp=.26;}
          if(rank>=3&&meta?.chargeTier>=2)queue(g,m,d*.29,1,.44);
        }
        break;
      case 11:
        if(strong&&!r.sigil){p.absorbShield=max(p.absorbShield||0,round(stats(g.s).max*.09));r.sigil=2.5;}
        if(rank>=2&&!r.blood){heal(g,counter&&rank>=3?.064:.032);r.blood=.94;}
        break;
    }
    let element=ELEMENT_OF[tree];
    if(chill)element=0;
    if(source==="breath")element=1;
    if(thrust&&tree!==5&&w!==4)element=3;
    d*=absorb(g,m,element,tree,rank);
  }
  // One forged heirloom may resonate at a time, and only while wielding its form.
  if(b.relic===w+1&&(b.forge&(1<<w))){
    if(w===0&&meta?.precise)queue(g,m,d*.45,3);
    if(w===1&&meta?.finisher){
      m.burnTimer=max(m.burnTimer||0,3);m.burnTick=.5;
      m.burnDps=max(m.burnDps||0,round(stats(g.s).atk*.35));
    }
    if(w===2&&dist(p,m)>=162&&!r.sigil){
      p.energy=min(100,p.energy+6);r.sigil=.4;
      flare(g,m,"龙吟",2,45);
    }
    if(w===4&&draw)queue(g,m,d*.39,0,.30);
    if(w===5&&m.broken)d*=1.6;
    if(w===3&&source==="spell"&&!r.sigil){
      r.sigil=.34;
      for(const o of g.mobs){
        if(o===m||o.type===3||o.type===8||o.hp<=0||dist(o,m)>205||!visible(g.s.zone,o,m))continue;
        for(let j=0;j<5;j++)move(g.s.zone,o,(m.x-o.x)*.09,(m.y-o.y)*.09);
      }
      flare(g,m,"月引",4,172);
    }
  }
  const pet=g.s.sky.pet;
  if(pet===0&&strong||pet===1&&chill||pet===2&&counter&&!r.moon||
     pet===3&&rear||pet===4&&strong&&r.sap!==g.swingSerial||
     pet===5&&strong&&r.wind!==g.swingSerial)cloudProc(g,true);
  if(pet===0&&strong)d*=1.14;
  if(pet===1&&chill)m.slow=3;
  if(pet===2&&counter&&!r.moon){heal(g,.05);r.moon=2;}
  if(pet===3&&rear)d*=1.12;
  if(pet===4&&strong&&r.sap!==g.swingSerial){p.energy=min(100,p.energy+6);r.sap=g.swingSerial;}
  if(pet===5&&strong&&r.wind!==g.swingSerial){p.skill=max(0,p.skill-.52);r.wind=g.swingSerial;}
  // Release timing is measured against charged seconds, independent of monitor refresh.
  if(source==="charge"&&p.exactCharge||meta?.timed241){d*=1.4;flare(g,m,"弦月",1,135);}
  if(m.duel?.boss&&m.phase<3){
    const gate=m.phase===1?.65:.3;
    d=min(d,max(1,m.hp-Math.floor(m.max*gate)));
  }
  if(g.duel?.boon===0)d*=1.18;
  const a=r.live,n=a.notes[a.n++%NOTES];
  n.x=m.x;n.y=m.y;n.t=r.age;n.weight=strong?4:1;
  n.power=min(round(stats(g.s).atk*5),max(1,round(d*.50)));
  return max(1,round(d));
}
export function duelBlocked(g,name){
  if(g.echo2?.seal>0&&["skill","ultimate","breath","avatar","frost","pierce","partnerCombo"].includes(name)){
    g.note("封术 · 用普攻、格挡或闪避拖过禁咒");return true;
  }
  if(name==="chargeRelease"&&g.p.charging&&g.s.sky?.battle){
    const t=g.p.charge;
    g.p.exactCharge=t>=1.2&&t<=1.36;
  }
  return false;
}
const PAIR=["狐火渡","冰弦回潮","岚翼破阵","春日宴"];
export function partyCombo(g){
  const p=g.p,r=g.echo2,s=g.s,j=s.sky.saga.party;
  if(!r||g.ko||!Number.isInteger(j)||j<0||j>3||p.cast||p.dash||p.follow||p.charging||p.art||g.nian||g.arena?.lesson)return false;
  if(p.comboCool>0||!(p.comboCharge>=60)){g.note(p.comboCool>0?"合击冷却中":"凝聚 60 默契后再合击");return false;}
  const three=(s.sky.saga.bond?.[j]||0)>=40&&p.comboCharge>=100;
  p.comboCharge-=three?100:60;p.comboCool=three?15:11;
  p.cast=.45;p.inv=max(p.inv,.56);p.attack=0;g.stop();
  r.combo=1;r.party=j;r.triple=three;
  const st=stats(s);
  for(const m of g.mobs){
    if(m.hp<=0||dist(p,m)>335+.2*m.size||!visible(s.zone,p,m))continue;
    const f=absorb(g,m,[1,0,3,2][j],-1,0);
    g.damage(m,round(st.atk*st.power*(j===3?2.8:4.4)*f),true,"duet",16,{weight:4,beat:j,finisher:true});
    if(j===0){m.burnTimer=3;m.burnTick=.5;m.burnDps=round(st.atk*.55);}
    if(j===1)m.slow=3.5;
    if(j===2&&!m.poiseMax)m.stun=max(m.stun||0,.7);
    if(three)queue(g,m,st.atk*st.power*4,s.sky.pet>=0?0:1,.52);
  }
  if(j===3)heal(g,.26);
  if(three&&s.sky.pet>=0)heal(g,.11);
  flare(g,p,three?"三人绝技 · "+PAIR[j]:PAIR[j],[1,0,3,2][j],260);
  g.emit("fx","skyCombo",p,j);
  return true;
}
export function tickRecording(g,dt){
  const r=g.echo2;
  r.age+=dt;r.interval+=dt;
  if(r.interval>=STEP){frame(g,r);r.interval-=STEP;}
  if(r.actor)play(g,r,dt);
  r.cool=max(0,r.cool-dt);r.blood=max(0,r.blood-dt);r.twin=max(0,r.twin-dt);
  r.combo=max(0,r.combo-dt);r.summon=max(0,r.summon-dt);r.seal=max(0,r.seal-dt);
  r.moon=max(0,r.moon-dt);r.sigil=max(0,r.sigil-dt);
  for(const b of r.anim)if(b.life>0)b.life-=dt;
  for(const b of r.delayed){
    if(!(b.life>0))continue;
    b.life-=dt;
    if(b.life<=0){
      if(b.m.hp>0&&g.mobs.includes(b.m)&&dist(b,b.m)<175){
        g.damage(b.m,b.power,false,"echo");
        flare(g,b.m,"",b.element,91);
      }
      b.m=null;
    }
  }
}
