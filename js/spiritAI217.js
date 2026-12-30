import {meet232,napSite232,pounce232,ramp232} from "./living232.js";
import {shore218} from "./field218.js";
import {FOUR,tierOf,advanceTravel,cubClass} from "./spirits217.js";
import {visible} from "./impact.js";
import {walk} from "./world.js";
const {min,max,hypot,abs,sign,sin,cos}=Math;
function actor(p,id){
  return {id,x:p.x+(p.face||1)*92,y:p.y-20,px:p.x,py:p.y,face:p.face||1,pace:0,t:0,air:0,idle:0,phase:0,scan:0,kind:"follow",cast:null,brace:0,shield:0};
}
function seek(o,x,y,dt,speed,face,scale=1){
  const dx=x-o.x,dy=y-o.y,d=hypot(dx,dy),l=d<3*scale?0:min(d,min(40*scale+d*6,speed)*dt);
  if(l>0){o.x+=dx*l/d;o.y+=dy*l/d;if(abs(dx)>6*scale)o.face=sign(dx);}
  else if(face)o.face=face;
  o.pace+=(min(1,l/(dt*155*scale||1))-o.pace)*(1-Math.exp(-dt*15));
  o.phase=(o.phase+l/(scale*(o.id===3?56:92)))%1;
  o.t+=dt;
  o.depth=o.y;
}
const targetable=m=>m.hp>0&&!m.tutor&&!(m.duel?.wild&&!m.duel.awake)&&!m.phaseInv&&!m.spawnInv&&!m.coreShield&&!m.nightSeal;
function closest(g,p,limit,exclude){
  let out=null,best=limit;
  for(const m of g.mobs){
    if(!targetable(m)||exclude?.includes(m))continue;
    const d=hypot(m.x-p.x,m.y-p.y);
    if(d<best&&(g.arena||visible(g.s.zone,p,m))){out=m;best=d;}
  }
  return out;
}
export function castSpirit(g,manual=false){
  const s=g.s,q=s.spirits,id=q?.active,o=g.spirit;
  if(!o||o.id!==id||id<0||g.arena||g.ko||s.hp<=0||g.nian||g.trial||g.evoTrial||g.parade)return false;
  if(o.cast||q.cd>0){if(manual)g.note("灵技冷却 · "+Math.ceil(q.cd)+" 秒");return false;}
  const p=g.p;
  const enemy=closest(g,p,manual?390:286);
  if(!enemy&&id!==3){if(manual)g.note("靠近敌人，再唤它出招");return false;}
  if(id===3&&!manual&&(!enemy||(!enemy.wind&&s.hp>o.maxHp*.78)))return false;
  const foe=id===3?p:enemy;
  const level=tierOf(q.pack[id]);
  const chain=[foe];
  if(id===0)while(chain.length<=level){
    const next=closest(g,chain.at(-1),245,chain);
    if(!next)break;
    chain.push(next);
  }
  o.cast={age:0,turn:0,awakened:!!(s.veil232?.evolved&(1<<id)),level,x:foe.x,y:foe.y,ox:o.x,oy:o.y,chain,dir:sign(foe.x-o.x)||o.face};
  q.cd=FOUR[id].cd*(q.pack[id].gear&2?.9:1);
  if(manual)g.note(FOUR[id].move);
  g.emit("fx","bellCall",o);
  return true;
}
function hit(g,o,q,st,echo=false){
  const id=o.id,a=q.level;
  const dmg=st.atk*st.power*(1+.12*a)*(g.s.spirits.pack[id].gear&8?1.12:1);
  const ok=m=>targetable(m)&&g.mobs.includes(m)&&(g.arena||visible(g.s.zone,g.p,m));
  if(id===3){
    o.shield=Math.ceil(st.max*(.08+.04*a)+(q.awakened?st.max*.06:0));o.brace=q.awakened?6:5;
    const n=min(st.max-g.s.hp,Math.round(st.max*[0,.03,.05][a]));
    if(n>0){g.s.hp+=n;g.emit("fx","heal",g.p,n);}
    g.emit("fx","block",g.p);
  }else if(id===2){
    for(let i=g.mobs.length-1;i>=0;i--){
      const m=g.mobs[i];
      if(m&&hypot(m.x-q.x,m.y-q.y)<90+34*a&&ok(m))
        g.damage(m,Math.round(dmg*(echo?1.08*.42:q.turn?.6:1.08)),false,"pet");
    }
  }else{
    const m=q.chain[echo?0:q.turn];
    if(m&&ok(m)&&hypot(m.x-q.x,m.y-q.y)<(id===1?116:370)){
      if(id===0&&a===2)m.slow=max(m.slow||0,1.6);
      const mult=id===0?1.27:id===1&&a===2&&m.hp<m.max*.4?2.55:1.52;
      const hp=m.hp;
      g.damage(m,Math.round(dmg*(echo?q.paw*.55:mult)),false,"pet",0,{spiritForce:id===1&&!echo?[12,20,30][a]:0});
      if(id===1&&!echo&&m.hp<hp)q.paw=mult;
      if(id===0&&q.awakened&&!q.turn&&g.s.hp>0&&m.hp<hp){
        const n=min(st.max-g.s.hp,Math.round(st.max*.04));
        if(n>0){g.s.hp+=n;g.emit("fx","heal",g.p,n);q.heal=true;}
      }
    }
  }
  if(!echo)q.turn++;
}
export function guardSpirit(g,d){
  const o=g.spirit;
  if(!o||o.id!==3||g.s.spirits.active!==3||o.brace<=0||o.shield<=0||g.nian||g.arena||g.trial||g.evoTrial)return d;
  const absorb=min(o.shield,d);
  o.shield-=absorb;
  if(absorb>0)g.emit("fx","block",g.p);
  return d-absorb;
}
function follow(o,p,dt,sky,info,scale,cub,mood,water=false,home=null){
  const moving=hypot(p.x-o.px,p.y-o.py)>.01||p.attack>0||p.dash>0||p.cast>0;
  if(!info||info.danger||info.x!==o.hintX||info.y!==o.hintY){
    o.hintTime=0;o.hintX=info?.x;o.hintY=info?.y;
  }else if((o.hintTime+=dt)>4.4)info=null;
  o.idle=moving?0:o.idle+dt;
  const rain=sky.weather==="rain"||sky.weather==="storm";
  const side=p.face||1;
  // Keep the wings, the familiar behind Lumi and her face unobstructed.
  const crowded=cub&&side*(cub.x-p.x)>0;
  const dx=scale*((crowded?145:108)+(mood===2?28:mood===3?-28:0));
  let tx=p.x+side*dx,ty=p.y-16*scale;
  const before=o.kind;
  o.kind="follow";
  // One lap and rest, then approach the traveller. All positions are targets
  // for seek(), including after the player interrupts a trick with movement.
  const moment=(o.idle-5.2)%15;
  o.skittish=max(0,(o.skittish||0)-dt);
  if(o.id===3&&info?.danger&&!o.threat)o.skittish=.88;
  o.threat=!!info?.danger;
  const rest=home&&!moving&&o.idle>(home.sky?.night?2.7:8);
  if(o.guard>0){
    // Interpose on the threat side without changing damage or granting a
    // second shield. The actual absorb remains exclusive to Xuanwu.
    const mx=info?.danger?info.x-p.x:side,my=info?.danger?info.y-p.y:0;
    const k=scale*72/(hypot(mx,my)||1);
    tx=p.x+mx*k;ty=p.y+my*k+scale*9;o.kind="defend";
  }else if(info){
    const dx=info.x-p.x,dy=info.y-p.y,f=min(.8,130*scale/(hypot(dx,dy)||1));
    tx=p.x+dx*f;ty=p.y+dy*f;
    o.kind=info.danger?"alert":"find";
    if(mood===1&&info.danger){tx=p.x-sign(dx)*80*scale;ty=p.y+(11+sin(o.t*6)*6)*scale;}
    if(mood===0&&!info.danger){tx+=cos(o.t*3)*12*scale;ty+=sin(o.t*3)*14*scale;}
    if(o.skittish>0)o.kind=o.skittish>.36?"retreat":"peek";
  }else if(rest){
    if(before!=="nest"&&before!=="nap"||o.nestX==null)napSite232(o,home);
    tx=o.nestX;ty=o.nestY;o.kind=hypot(tx-o.x,ty-o.y)<4*scale?"nap":"nest";
  }else if(o.id===0&&water&&!sky.night&&o.idle>1.32&&o.idle%15>1.32&&o.idle%15<5.15){
    const a=(o.idle%15-1.32)*3.42;
    tx=p.x+side*scale*(75+24*sin(a));ty=p.y+scale*(16+9*sin(a*2));o.kind="splash";
  }else if(o.idle>5.2&&!sky.night&&moment<12){
    if(moment>=9){
      tx=p.x+side*scale*(64+3*cos((moment-9)*5.7));ty=p.y+scale*3;o.kind="stroke";
    }else if(o.id===0){
      if(moment<5.25){
        const a=moment*2*Math.PI/5.25;
        tx=p.x+side*scale*125*cos(a);ty=p.y+scale*(64*sin(a)-22);o.kind="orbit";
      }else{
        tx=p.x+side*scale*53;ty=p.y-scale*64;o.kind="shoulder";
      }
    }else if(o.id===1){
      if(moment<2.24)o.kind="stretch";
      else if(moment<5.15)o.kind="lick";
      else{
        const a=(moment-5.15)*2.24;
        tx+=side*scale*54*cos(a);ty+=33*scale*sin(a*1.6);o.kind="chase";
      }
    }else if(o.id===2){
      if(moment<4.8){
        tx=p.x+side*scale*130;ty=p.y-scale*75;o.kind=moment<2.5?"perch":"preen";
      }else{
        const u=ramp232(moment,4.8,5.67);
        tx=p.x+side*scale*(130-83*u);
        ty=p.y-scale*(75-18*u+26*sin(u*Math.PI));
        o.kind="shoulder";
      }
    }else{
      tx=p.x+side*scale*(85+8*cos(moment));ty=p.y+scale*4;
      o.kind=moment<2.18?"retreat":moment<4.26?"peek":"watch";
    }
  }else if(rain&&!moving){
    tx=p.x+side*scale*(crowded?114:68);ty=p.y-15*scale;o.kind="shelter";
  }else if(mood===3&&o.idle>1&&o.idle<5){
    tx=p.x+side*61*scale;ty=p.y+5*scale;o.kind="stroke";
  }else if(mood===2&&!sky.night&&o.idle>2){
    tx+=22*scale*cos(o.t*.98);ty+=45*scale*sin(o.t*1.2);o.kind="watch";
  }else if(mood===0&&moving){
    tx+=20*scale;ty+=sin(o.t*5.5)*16*scale;
  }else if(o.id===1&&mood===0&&o.idle>3&&!sky.night&&o.idle%14<8&&o.idle%14>3){
    tx=p.x+side*(dx+scale*(13+39*cos(o.t*2.4)));ty=p.y+scale*(sin(o.t*3)*33-16);
    o.kind="chase";
  }else if(o.idle>6&&sky.night)o.kind="nap";
  if(!info&&!rest&&o.kind!=="orbit"&&abs(tx-o.x)>100*scale&&(tx-p.x)*(o.x-p.x)<0)ty=p.y+scale*56;
  if(cub&&!rest&&o.kind!=="shoulder"&&o.kind!=="stroke"&&hypot(tx-cub.x,ty-cub.y)<62*scale)ty=cub.y-scale*71;
  const prev=o.face;
  const arrival=o.kind==="defend"?sign(tx-p.x):info?sign(info.x-o.x):o.kind==="watch"?side:sign(p.x-o.x);
  seek(o,tx,ty,dt,scale*(o.kind==="defend"?712:rest?187:mood===0?508:mood===1?409:465),arrival,scale);
  if(o.kind==="stroke"||o.kind==="shoulder")o.face=-side;
  if(o.kind==="defend")o.face=sign(tx-p.x)||side;
  if(o.face!==prev)o.turn=1;
  o.turn=max(0,(o.turn||0)-dt*6.6);
  o.motionTime=before===o.kind?(o.motionTime||0)+dt:0;
  if(o.kind==="splash"){
    const phase=o.motionTime*6.84/(2*Math.PI)%1;
    if(before!==o.kind||phase<o.wave){o.splashX=o.x;o.splashY=o.y;}
    o.wave=phase;
  }
  if(o.kind==="chase"){
    if(before!==o.kind)o.butterfly=o.face;
    else o.butterfly+=(o.face-o.butterfly)*(1-Math.exp(-dt*5.9));
  }
  const shoulder=o.kind==="shoulder";
  o.landing=(o.landing||0)+((shoulder?1:0)-(o.landing||0))*(1-Math.exp(-dt*5.8));
  const lift=o.kind==="orbit"?18+12*sin(o.idle*4):o.kind==="chase"?34*pounce232(o.motionTime):
    o.kind==="splash"?19*(.5-.5*cos(o.motionTime*6.84)):mood===0?o.pace*max(0,sin(o.t*12))*10:0;
  o.air+=(scale*lift-o.air)*(1-Math.exp(-dt*31));
  if(o.kind==="shoulder"||o.kind==="perch"||o.kind==="preen")o.depth=p.y+2;
  if(abs(o.x-p.x)<46*scale&&abs(o.y-p.y)<53*scale)o.depth=p.y-1;
  o.px=p.x;o.py=p.y;meet232(p,o);
}
export function spiritStep(g,dt,sky,st){
  const s=g.s,p=g.p,q=s.spirits;
  if(!q||g.nian||g.ko||g.parade||g.trial||g.evoTrial||g.crossing||g.room2||g.traverse2||g.arena){g.spirit=null;return;}
  const l=g.strides217;
  if(l){advanceTravel(s,dt,hypot(l.x-p.x,l.y-p.y),g);l.x=p.x;l.y=p.y;}
  else g.strides217={x:p.x,y:p.y};
  if(q.active<0){g.spirit=null;return;}
  let o=g.spirit;
  if(!o||o.id!==q.active||hypot(o.x-p.x,o.y-p.y)>595)o=g.spirit=actor(p,q.active);
  o.maxHp=st.max;
  o.echoLeft=max(0,(o.echoLeft||0)-dt);
  o.guard=max(0,(o.guard||0)-dt);
  if((s.hp<o.previousHP||p.hitTimer>0&&!o.hurt)&&s.hp>0)o.guard=.86;
  o.hurt=p.hitTimer>0;o.previousHP=s.hp;
  o.brace=max(0,o.brace-dt);
  if(g.care218){o.kind="stroke";o.px=p.x;o.py=p.y;return;}
  if((o.scan-=dt)<=0&&!o.cast){
    o.scan=.21;
    const threat=closest(g,p,310);
    o.info=threat?{x:threat.x,y:threat.y,danger:true}:g.petHint;
    if(!o.info){
     let best=300;
     for(const obj of g.objects||[]){
       if(obj.id!=="chest"&&obj.kind!=="chest"&&obj.kind!=="cache"&&!obj.chest)continue;
       const d=hypot(obj.x-p.x,obj.y-p.y);
       if(d<best){best=d;o.info=obj;}
     }
    }
    if(q.auto&&threat)castSpirit(g);
  }
  const a=o.cast;
  if(a){
    const e=a.chain[0],age=a.age+=dt;
    const u=min(1,max(0,(age-.16)/.24));
    if(!a.turn&&e.hp>0&&age<.32){a.x=e.x;a.y=e.y;}
    o.t+=dt;o.face=a.dir;o.pace=0;o.kind="cast";
    if(o.id===1||o.id===2){
      const frac=(1-(1-u)**2)*(o.id===2?.71:1);
      o.x=a.ox+(a.x-a.dir*18-a.ox)*frac;
      o.y=a.oy+(a.y-a.oy)*frac;
      o.air=sin(u*Math.PI)*62+(o.id===2?36*sin(age*3.3):0);
      o.depth=o.y+2;
    }
    if(a.turn===0&&age>=.4||o.id===0&&a.turn<a.chain.length&&age>=.4+.115*a.turn||
      o.id===2&&a.level===2&&a.turn===1&&age>.77)hit(g,o,a,st);
    // Use the original lock and centre. Do not chase a despawned or
    // invulnerable target and never re-evaluate the player's new loadout.
    if(a.awakened&&!a.echo&&(o.id===1&&a.paw&&age>=.69||o.id===2&&age>=.94)){
      a.echo=true;hit(g,o,a,st,true);
      o.echoLeft=.39;o.echoX=a.x;o.echoY=a.y;o.echoFace=a.dir;o.echoRadius=90+34*a.level;
    }
    if(age>1.04){o.cast=null;o.air=0;o.scan=.36;}
  }else follow(o,p,dt,sky,o.info,1,g.cub,q.pack[q.active].mood,
    shore218(s.zone,p.x,p.y)||sky.weather==="rain");
}
export function onRoad(w,h,dist){
  const q=w.s.spirits;if(!q)return;
  advanceTravel(w.s,h,dist*2,null,w.mount?.id);
  const p=w.p;
  if(q.active<0){w.spirit=null;return;}
  if(!w.spirit||w.spirit.id!==q.active||hypot(w.spirit.x-p.x,w.spirit.y-p.y)>220)w.spirit=actor(p,q.active);
  const shore=p.layer===1?hypot(p.x-1401,p.y-584)<100:hypot(p.x-210,p.y-597)<134;
  follow(w.spirit,p,h,w.sky,w.interest217,.58,w.s.nian?.follow?w.cub:null,q.pack[q.active].mood,shore||w.sky.weather==="rain");
}
// Shared small-scene companion. Never credit a door warp or a cinematic.
export function visitSpirit(w,h,scale,inside=false){
  const q=w.s.spirits,p=w.p;
  if(!q)return;
  const o=w.spirit,d=o?hypot(o.px-p.x,o.py-p.y):0;
  advanceTravel(w.s,h,d,null,w.mount?.id);
  if(q.active<0){w.spirit=null;return;}
  if(!o||o.id!==q.active||d>100)w.spirit=actor(p,q.active);
  const room=inside&&(w.area==="room"||w.area==="bedroom"||w.area==="study"||w.area==="pantry");
  const water=w.area==="pier"||w.area==="springhouse"||!inside&&(w.sky?.weather==="rain"||w.s.sea?.inside);
  follow(w.spirit,p,h,inside?clearSky:w.sky||clearSky,w.treasure218,scale,w.cub,q.pack[q.active].mood,water,room?w:null);
  const a=w.spirit;
  if(!room&&(w.lounge?.pose==="sleep"||inside&&w.sky?.night&&a.idle>3))a.kind="nap";
  if(w.area){
    a.x=min(860,max(41,a.x));a.y=min(560,max(73,a.y));
  }
}
const clearSky={weather:"clear",night:false};
// React to sights and sounds even if the player only has the traditional cub.
export function cubScout(g,c){
  const s=g.s,p=g.p;
  if(!s.spirits||c.play?.mode!=="idle"||g.inCombat?.())return;
  if(g.petHint&&cubClass(s)===2&&hypot(g.petHint.x-p.x,g.petHint.y-p.y)<295){
    const a=g.petHint;
    if(walk(s.zone,a.x-21,a.y+10))return {x:a.x-21,y:a.y+10};
  }
}
