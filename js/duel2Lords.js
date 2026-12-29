import {sunStep,stopSun} from "./sunBoss220.js";
import {tideStep,stopTide} from "./tideBoss219.js";
import {huntStep,huntDodge} from "./eclipse218.js";
import {glassStep,glassCast,shatter,MOONSTRIKE} from "./mirror217.js";
// The hit regions below also drive the telegraph renderer. All points are in
// world space and lock at the start of a warning, including delayed strikes.
import {walk,move,dist} from "./world.js";
import {noviceScale} from "./difficulty.js";
import {stats} from "./story.js";
import {flare} from "./duel2Echo.js";
const {hypot,cos,sin,PI,min,max,abs,round}=Math;
export const LORDS=[
 ["九尾樱狐","瓣影惑心","认准脚下的金印，离开三重花火。"],
 ["深海女王","回潮水牢","浪潮有缝，涟漪中心可以避浪。"],
 ["永冬古龙","霜翼封湖","重击折翼会减少一轮冰棱，留意两翼交叉。"],
 ["圣林守护者","汲魂之根","离开根须，击碎木灵，阻止吸取生命。"],
 ["雷鸣将军","雷光拔刀","收刀后会沿亮线瞬移，格挡可打断连击。"],
 ["堕落龙骑士","残月仿剑","连续回斩并模仿你的武器，绕到枪背。"],
 ["无声帝王","禁声敕令","脱离暗环，技能被封时仍能普攻与格挡。"],
 ["星钟之神","逆转刻度","记住四秒前的位置，时间倒流后迅速离开。"]
];
export const WORLD21=[
 ["苍穹应龙","云霆绝岭","追逐低飞龙影，重击破鳞。离开雷圈，等它落地。"],
 ["九尾月狐","三日月","脚边有月牙的才是真身。攻击它能解除幻影。"],
 ["梦境蝶后","蝶梦回廊","蝶影展开会减速，穿过蓝色梦眼即醒。"],
 ["无名剑圣","无相返刃","连续三次相同招式会被反制。绕背、换武或格挡。"]
];
export const MODES=["普通","困难","噩梦","神话"];
export const WEAVES=[
 ["樱露团子","引魂蝶","花影狼","镜面卫士","绯狐祭司"],
 ["潮泡灵","溺羽妖","长鳍猎犬","螺甲兵","海雾行者"],
 ["雪绒怪","冰灯鬼","冻原白牙","冰锤卫士","凛冬咏者"],
 ["荆棘果","木灵","翡翠豹","朽木守卫","蕨叶术士"],
 ["惊雷丸","电光游魂","迅雷犬","破阵将","鸣雷术士"],
 ["熔岩团","烬翼","焚野狼","焦土骑士","赤焰行者"],
 ["墨滴","夜行鬼","影獒","静默卫","夺声使"],
 ["空时胶质","残刻游魂","裂隙猎手","断钟傀儡","倒悬星官"]
];
export const COLORS=["#ff9abb","#59ecff","#accfff","#6df3b1","#ffde71","#ff8e62","#c2a6ff","#ffe4a5","#86edff","#ffa0d9","#b7bcff","#ffcf8b"];
export const REMEDY=["脱离花阵","穿过间隙","离开冰面","挣脱藤根","横闪或格挡","侧闪避锋","离开暗域","记住原位"];
const families=[0,1,4,5,6];
export const ENEMIES=WEAVES.flatMap((row,affinity)=>row.map((name,j)=>({
  name,affinity,type:families[j],elite:j>=3
})));
const masks=["frostbite","ironclad","frenzy"];
const direct21=new Set(["sword","spell","charge","pierce","aircut","plunge","airRaid","breath","nova"]);
function checkSpot(g,x,y){
  const zone=g.s.zone;
  for(let i=0;i<12;i++){
    if(walk(zone,x,y))return {x,y};
    x+=(768-x)*.28;y+=(511-y)*.28;
  }
  return {x:768,y:511};
}
export function spawnKin(g,k,x,y,idle=false,shade=false){
  const data=ENEMIES[k],i=data.affinity;
  const spot=checkSpot(g,x,y);
  const m=g.spawn(data.type,spot.x,spot.y,{noMutate:true,
    affixes:data.elite?[masks[(k+i)%3]]:null});
  const r=g.duel;
  const tier=r?.diff||0;
  m.hp=m.max=round(m.max*(shade?.4:1+i*.048)*(1+tier*.21+(r?.depth||0)*.007));
  m.speed*=1+tier*.039+i*.01;m.dmg=round(m.dmg*(1+tier*.1));
  m.displayName=data.name;
  m.duel={boss:false,id:i,kin:k,wild:idle,awake:!idle,shade,timer:2+k%4*.6,fx:0,fy:1};
  m.matter2=i===2?"ice":i===3?"wood":data.elite?"iron":null;
  return m;
}
export function spawnLord(g,id){
  const r=g.duel,spot=checkSpot(g,755,399);
  const m=g.spawn(8,spot.x,spot.y,{noMutate:true,mode:"awakeningBoss"});
  m.isAwakeningBoss=false;
  m.size=id===2?231:id===7?220:196;
  m.displayName=(id>=8?WORLD21[id-8]:LORDS[id])[0];m.matter2=["silk","ice","ice","wood","iron","iron","iron","scale","scale","silk","ward","iron"][id];
  const t=r.diff;m.cool=1.15;m.cadence=1-t*.07;
  // The legacy arena drops novice protection at level 5. Stretch this to
  // level 9 for the story path without weakening nightmare or mythic runs.
  const ramp=noviceScale(g.s.level);
  const ease=min(1,(.36+(g.s.level-1)*.09)/ramp);
  const scale=t===0?ease:t===1?(ease+1)/2:1;
  m.dmg=round(m.dmg*(.86+t*.125)*(t===0&&g.s.level<8?.91:1));
  m.max=m.hp=round(m.max*scale*((id>=8?.95+(id-8)*.04:.49+id*.042)+t*.16+r.depth*.004));
  m.poiseMax=m.poise=round(m.poiseMax*(.84+t*.1));
  m.duel={boss:true,id,fx:0,fy:1,timer:.55,step:0,cast:0,count:0,hue:COLORS[id],
    strike:0,clones:[],markX:g.p.x,markY:g.p.y,teleport:0,echo:0,
    clap:0,clock:0,heal:0,root:0,shift:0,phaseShift:0,seal:0};
  if(id>=8){
    // These guardians use their own postures instead of the mirror dragon's horn/mail.
    m.parts=null;
    m.size=[231,196,186,178][id-8];
    Object.assign(m.duel,{world:true,armour:3,charm:0,dream:0,eyeX:0,eyeY:0,
      high:0,glide:0,expose:0,repeat:0,last:null,read:0,foresight:0,counter:0});
  }
  r.lord=m;
  return m;
}
export function insideCast(q,p){
  const x=p.x-q.x,y=p.y-q.y;
  if(q.shape==="line")return abs(x*q.sin-y*q.cos)<=q.half&&abs(x*q.cos+y*q.sin)<=q.radius;
  const d=x*x+y*y;
  return d>=q.inner*q.inner&&d<=q.radius*q.radius;
}
function ring(g,m,x,y,r,time,delay=0,inner=0,mode=0){
  const a=g.echo2,casts=a.casts;
  let q;
  for(const item of casts)if(!item.life){q=item;break;}
  if(!q)return;
  q.owner=m;q.x=x;q.y=y;q.radius=r;q.inner=inner;q.shape="disk";q.fx=mode;
  q.delay=delay;q.span=time;q.life=time;q.flash=0;q.done=false;
  q.color=COLORS[m.duel.id];q.id=m.duel.id;
  return q;
}
function line(g,m,x,y,a,len,width,wind,delay=0,mode=0){
  const q=ring(g,m,x,y,len,wind,delay,0,mode);
  if(!q)return;
  q.shape="line";q.angle=a;q.half=width;q.cos=cos(a);q.sin=sin(a);
}
function extra(g,m){
  const p=g.p,i=m.duel.id;
  if(i===1||i===6)ring(g,m,p.x,p.y,143,1.24,0,54,i===6?6:0);
  else if(i===2||i===4)line(g,m,p.x,p.y,i===4?.6:-.6,218,35,1.03,0,i===2?2:0);
  else ring(g,m,p.x,p.y,82,1.06,0,0,i===3?3:0);
}
function summon(g,m,i){
  if(g.mobs.length>=5)return;
  const node=spawnKin(g,5*i+1,m.x+(g.mobs.length%2===0?-1:1)*176,m.y+90,false,true);
  node.cool=.9;
}
function launch(g,m){
  const d=m.duel,r=g.duel,p=g.p,i=d.id,dir=Math.atan2(p.y-m.y,p.x-m.x);
  const tier=m.phase-1,extra=tier+(r.diff>=2?1:0),wind=1.08-r.diff*.082-tier*.055;
  const pattern=d.step++%3;
  d.fx=cos(dir);d.fy=sin(dir);m.face=d.fx<0?1:-1;
  d.cast=d.span=wind;d.strike=0;
  d.timer=(2.38+wind-tier*.26-r.diff*.14);
  const step=r.diff>=2?1.35:1;
  const horns=m.parts?.horn===0;
  const blade=(angle,delay=0,half=51,mode=0)=>line(g,m,p.x,p.y,angle,390,half,wind,delay,mode);
  const pulse=(size=178,delay=0,inner=0,mode=0)=>ring(g,m,p.x,p.y,size,wind,delay,inner,mode);
  if(d.world)skyTrial(g,m,dir,pattern,wind,tier,blade,pulse);
  else if(i===0){
    if(pattern===0){
      d.clones.length=0;
      const original=(d.step+m.phase)%3;
      for(let j=0;j<3;j++){
        const theta=j*PI*2/3+dir;
        const spot=checkSpot(g,p.x+cos(theta)*185,p.y+sin(theta)*155);
        if(original===j){m.x=spot.x;m.y=spot.y;}
        else d.clones.push(spot);
        ring(g,m,spot.x,spot.y,j===original?133:108,wind,.08*j);
      }
      d.echo=wind+1.2;
      if(extra)summon(g,m,i);
    }else if(pattern===1){blade(dir);blade(dir+.85,.25);if(extra>=2)blade(dir-.85,.42);}
    else {pulse(174,0,69);if(extra)pulse(65,.8);}
  }else if(i===1){
    if(pattern===0){
      const offset=pattern+tier*1.9;
      for(let j=-2;j<=2;j++){
        if(j===(tier%2?1:-1))continue;
        line(g,m,p.x+sin(offset)*j*124,p.y-cos(offset)*j*124,offset,460,48,wind,0);
      }
    }else if(pattern===1){pulse(88,0,0,1);pulse(231,.27,121,1);}
    else {pulse(178,0,83,1);if(extra)pulse(280,.35,190,1);}
  }else if(i===2){
    if(pattern===0||pattern===2){
      blade(dir+.58,0,53,2);if(!horns)blade(dir-.58,.17,53,2);
      if(extra>=1)blade(dir,.45,45,2);
    }else for(let j=-1;j<=1;j++)ring(g,m,p.x+j*145,p.y,97,wind,abs(j)*.25,0,2);
  }else if(i===3){
    if(pattern===0){summon(g,m,i);if(extra)summon(g,m,i);d.root=wind+2.5;}
    else if(pattern===1){pulse(126,0,0,3);pulse(248,.53,132,3);}
    else {blade(dir,0,62,3);blade(dir+PI/2,.35,62,3);}
  }else if(i===4){
    blade(dir,0,45,4);
    if(pattern||extra)blade(dir+PI/2,.54,45,4);
    if((pattern===2||extra>=2)&&!horns)blade(dir+PI/4,1.08,43,4);
    if(r.diff>=2)blade(dir-PI/4,1.63,40,4);
    d.timer+=.46;
  }else if(i===5){
    const w=p.ars.weapon;
    if(pattern===0||w===2)blade(dir,0,67,4);
    else if(w===1){pulse(117);pulse(199,.36,95);}
    else if(w===3){pulse(136);pulse(107,.5);}
    else ring(g,m,m.x,m.y,206,wind);
    if(!horns)blade(dir+PI*.74,.69,51,4);
  }else if(i===6){
    if(pattern===0){pulse(238,0,77,6);if(extra)pulse(71,.73,0,6);}
    if(pattern===1)for(let j=-2;j<=2;j++)line(g,m,p.x+144*j,p.y,.12,350,39,wind,.06*abs(j),6);
    if(pattern===2){pulse(138,0,0,6);if(extra)blade(dir,.5,52,6);}
  }else{
    if(!pattern){
      d.markX=p.x;d.markY=p.y;d.markHp=m.hp;d.markBody={x:m.x,y:m.y};
      d.clock=4;
      ring(g,m,p.x,p.y,122,1.5,3.55);
      if(extra)blade(dir+.74,.28);
    }else{
      const count=2+extra;
      for(let j=0;j<count;j++)blade(dir+j*PI/count,j*.36,34);
      if(pattern===2)pulse(276,0,187);
    }
  }
  if(r.diff===3&&pattern===2)ring(g,m,m.x,m.y,342,wind*step,.25,214);
  g.emit("fx","lordGather",m);
  if(d.step===1){const art=d.world?WORLD21[i-8]:LORDS[i];g.note(art[1]+" · "+art[2]);}
}
export function duelAI(g,m,dt){
  const d=m.duel,p=g.p;
  if(!d.boss){
    if(!d.awake){
      if(dist(m,p)>148&&m.hp===m.max)return true;
      d.awake=true;
    }
    if(!m.stun&&!m.broken&&dist(p,m)<335&&(d.timer-=dt)<=0){
      d.timer=(m.isElite?4.8:7)+d.kin%3*.62;
      extra(g,m);
    }
    return false;
  }
  if(!g.duel||g.ko)return true;
  if(d.sun)return sunStep(g,m,dt,ring,line);
  if(d.tide)return tideStep(g,m,dt,ring,line,spawnKin);
  if(d.eclipse)return huntStep(g,m,dt,ring,line);
  if(d.world)advance21(g,m,dt);
  if(d.mirror)glassStep(g,m,dt);
  if(d.strike>0)d.strike-=dt;
  if(d.echo>0)d.echo-=dt;
  if(d.clap>0)d.clap-=dt;
  if(d.clock>0&&(d.clock-=dt)<=0){
    if(walk(g.s.zone,d.markX,d.markY)){
      g.stop();p.x=d.markX;p.y=d.markY;
      p.vx=p.vy=0;flare(g,p,"回溯",4,148);
    }
    m.x=d.markBody.x;m.y=d.markBody.y;
  }
  if(d.root>0&&(d.root-=dt)<=0){
    for(const o of g.mobs)if(o.duel?.shade&&o.hp>0){
      m.hp=min(m.max,m.hp+round(m.max*.04));o.hp=0;flare(g,m,"汲取",3,131);
    }
  }
  if(m.stun||m.broken||m.phaseInv>0)return true;
  if(d.cast>0){d.cast=max(0,d.cast-dt);return true;}
  d.timer-=dt;
  if(d.timer<=0&&(!d.world||d.read<=0)){if(d.mirror)glassCast(g,m,ring,line);else launch(g,m);return true;}
  const dx=p.x-m.x,dy=p.y-m.y,n=hypot(dx,dy)||1;
  d.fx=dx/n;d.fy=dy/n;m.face=dx<0?1:-1;
  const step=m.speed*dt*(m.slow>0?.62:1);
  const ranged=d.id===9||d.id===10||d.id===0||d.id===1||d.id===3||d.id===6;
  const desire=ranged?225:98;
  const a=n>desire+14?1:n<desire-24?-.5:0;
  const side=ranged?.41*(d.step%2?1:-1):0;
  move(g.s.zone,m,(a*d.fx-side*d.fy)*step,(a*d.fy+side*d.fx)*step);
  return true;
}
export function cancelCasts(g,m){
  for(const q of g.echo2.casts)if(q.owner===m){q.life=0;q.owner=null;}
  if(m.duel.boss){
    m.duel.cast=m.duel.echo=m.duel.clock=m.duel.root=0;
    if(m.duel.sun)stopSun(m.duel);
    if(m.duel.tide)stopTide(m.duel);
    if(m.duel.eclipse)m.duel.aftershock=m.duel.ride=0;
    if(m.duel.world){
      const a=m.duel;a.charm=a.dream=a.read=a.high=a.glide=a.foresight=0;a.expose=1.25;
    }
    m.duel.timer=1.06;
  }
}
export function tickCasts(g,dt){
  const p=g.p;
  for(const q of g.echo2.casts){
    if(!q.life)continue;
    const m=q.owner;
    if(m.hp<=0||m.broken){q.life=0;q.owner=null;continue;}
    if(q.delay>0){q.delay-=dt;continue;}
    if(q.done){
      q.flash-=dt;
      if(q.flash<=0){q.life=0;q.owner=null;}
      continue;
    }
    if((q.life-=dt)>0)continue;
    q.done=true;q.flash=.28;q.life=.001;
    if(m.duel.boss&&m.duel.strike<=0){
      g.emit("fx","lordStrike",m);m.duel.strike=.2;
      if(m.duel.mirror)m.duel.tempo=.36;
    }
    if(q.fx===4){
      let spot=checkSpot(g,q.x+q.cos*94,q.y+q.sin*94);
      if(m.duel.mirror&&!walk(g.s.zone,spot.x,spot.y))spot=q;
      m.x=spot.x;m.y=spot.y;m.duel.clap=.24;
    }
    if(!insideCast(q,p)){
      if(q.fx===98&&m.duel.tide&&hypot(p.x-q.x,p.y-q.y)<q.inner){
        m.finisherWindow=1.55;
        m.duel.timer=max(m.duel.timer,1.55);
        p.energy=min(100,p.energy+16);
        g.emit("fx","parry",p);g.note("逆流 · 星力 +16，龙鳞松动");
      }
      continue;
    }
    const old=g.s.hp;
    const counter=(q.fx===MOONSTRIKE||m.duel.eclipse)&&p.inv>0&&p.dash>0&&p.buff<=0;
    const power=m.duel.eclipse? (q.fx===85?1.38:!m.duel.wounds[0]&&(q.fx===81||q.fx===84)?.7:1):q.fx===4?1.14:1;
    g.hurt(round(m.dmg*power),m);
    if(counter&&!g.ko){if(m.duel.eclipse)huntDodge(g,m);else shatter(g,m);}
    if(g.ko)return;
    if(old<=g.s.hp)continue;
    if(q.fx===95)p.slow=max(p.slow||0,1.5);
    if(q.fx===1||q.fx===2||q.fx===3)p.slow=max(p.slow||0,q.fx===1?2.75:1.56);
    if(q.fx===3){
      m.hp=min(m.max,m.hp+round(m.max*.024));flare(g,m,"汲取",3);
    }
    if(q.fx===9&&m.duel.echo>0){m.duel.charm=1.3;flare(g,p,"惑心",4);}
    if(q.fx===6){g.echo2.seal=3.4;flare(g,p,"封术",4);}
  }
}

// Firework festival world encounters. Casts are issued against locked points,
// then played by the shared fixed-step clock and telegraph pool above.
function skyTrial(g,m,dir,pattern,wind,tier,blade,pulse){
  const d=m.duel,p=g.p;
  if(d.id===8){
    if(pattern===0){
      const target=checkSpot(g,p.x+cos(dir)*132,p.y+sin(dir)*132);
      d.fromX=m.x;d.fromY=m.y;d.toX=target.x;d.toY=target.y;
      d.glide=d.trip=wind+.38;
      d.cast=d.span=d.trip;
      blade(dir,0,d.armour>0?65:39);
      ring(g,m,target.x,target.y,167,d.trip,0,0,8);
      if(tier)blade(dir+PI/2,.66,45);
    }else if(pattern===1){
      for(let j=0;j<3+tier;j++){
        const a=dir+j*TAU/(3+tier);
        ring(g,m,p.x+cos(a)*155,p.y+sin(a)*155,112,wind,j*.112,0,8);
      }
      if(d.armour>0)pulse(85,.95,0,8);
    }else{
      pulse(300,0,134,8);
      if(d.armour>0)pulse(126,.69,0,8);
      if(tier===2)blade(dir+.9,.83,41);
    }
  }else if(d.id===9){
    if(pattern!==1){
      d.clones.length=0;
      const count=3+tier,who=(m.phase*2+d.step)%count;
      for(let j=0;j<count;j++){
        const a=j*TAU/count+dir;
        const o=checkSpot(g,p.x+cos(a)*211,p.y+sin(a)*195);
        if(j===who){m.x=o.x;m.y=o.y;continue;}
        d.clones.push(o);
        ring(g,m,o.x,o.y,116,wind+.29,.08*j,0,9);
      }
      d.echo=wind+1.75;
      pulse(124,.33,0,9);
    }else {
      for(let j=-1;j<=1;j++){
        const a=dir+j*.7;
        line(g,m,p.x-sin(a)*j*90,p.y+cos(a)*j*90,a,269,39,wind,(j+1)*.4);
      }
    }
  }else if(d.id===10){
    const spot=checkSpot(g,p.x+150*cos(dir+.7),p.y+150*sin(dir+.7));
    d.eyeX=spot.x;d.eyeY=spot.y;d.dream=wind+1.63;
    if(pattern===1){
      ring(g,m,spot.x,spot.y,346,wind+.47,0,61,10);
    }else{
      pulse(102,.12,0,10);
      for(let j=0;j<6+tier;j++){
        const a=dir-.46+TAU*j/(6+tier);
        const dx=200*cos(a),dy=200*sin(a);
        if(hypot(p.x+dx-spot.x,p.y+dy-spot.y)<128)continue;
        ring(g,m,p.x+dx,p.y+dy,91,wind,.18*j,0,10);
      }
    }
    d.timer+=.42;
  }else{
    d.foresight=wind*.62;
    if(pattern===0){
      blade(dir,0,43,4);
      if(tier)blade(dir+.5,.52,39,4);
      if(tier===2)blade(dir-.6,.88,39,4);
    }else if(pattern===1){
      ring(g,m,m.x,m.y,231,wind,0,0,11);
      if(tier)blade(dir+PI/2,.74,46,4);
    }else {
      const n=2+tier;
      for(let j=0;j<n;j++)blade(dir+j*PI/n,j*.33,36,4);
      d.timer+=.71;
    }
  }
}
const TAU=PI*2;
function advance21(g,m,dt){
  const d=m.duel,p=g.p;
  d.charm=max(0,d.charm-dt);
  d.expose=max(0,d.expose-dt);
  d.foresight=max(0,d.foresight-dt);
  d.read=max(0,d.read-dt);
  d.counter=max(0,d.counter-dt);
  if(d.dream>0){
    if(hypot(p.x-d.eyeX,p.y-d.eyeY)<=52){
      cancelCasts(g,m);d.timer=1.9;d.expose=1.9;
      flare(g,p,"破梦",3,90);
    }else d.dream=max(0,d.dream-dt);
  }
  if(d.glide>0){
    d.glide=max(0,d.glide-dt);
    const t=1-d.glide/d.trip,k=t*t*(3-2*t);
    const x=d.fromX+(d.toX-d.fromX)*k,y=d.fromY+(d.toY-d.fromY)*k;
    if(walk(g.s.zone,x,y)){m.x=x;m.y=y;}
    d.high=sin(PI*t);
    if(!d.glide)d.expose=.82;
  }
}
// Limit defensive effects to direct hits, so dots and minions cannot
// accidentally trigger a counter in place of a deliberate player choice.
export function encounterHit21(g,m,power,source,meta){
  const d=m.duel;
  if(!d?.world||power<=0)return power;
  if(d.expose>0||m.broken)return round(power*1.3);
  if(source==="parry"||source==="execute")return power;
  if(!direct21.has(source))return power;
  const w=meta?.form??g.p.ars.weapon;
  const heavy=!!meta?.finisher||!!meta?.counter||source==="charge"||source==="plunge"||source==="nova"||source==="pierce"||w===5;
  if(d.id===8){
    if(d.high>.35&&w!==3&&source==="sword"&&!g.p.flying)return round(power*.31);
    if(d.armour>0){
      if(heavy&&d.last!==g.swingSerial){
        d.last=g.swingSerial;
        if(--d.armour===0){
          cancelCasts(g,m);d.expose=2.2;d.timer=2.2;
          flare(g,m,"破鳞",1);g.emit("fx","shieldBreak",m);
          return power;
        }
      }
      return max(1,round(power*.7));
    }
  }
  if(d.id===9&&d.echo>0){
    cancelCasts(g,m);d.timer=1.72;
    flare(g,m,"碎镜",0);return round(power*1.3);
  }
  if(d.id===11){
    if((g.p.x-m.x)*d.fx+(g.p.y-m.y)*d.fy< -18||meta?.counter){
      d.repeat=0;d.foresight=0;
      return power;
    }
    if(d.serial===g.swingSerial)return d.counter>0?round(power*.4):power;
    d.serial=g.swingSerial;
    const key=w*2+(source==="sword"?0:1);
    d.repeat=d.last===key?d.repeat+1:1;d.last=key;
    if(!d.read&&(d.repeat>=3||d.foresight>0&&!heavy)){
      const p=g.p,dir=Math.atan2(p.y-m.y,p.x-m.x);
      // A fully telegraphed punish, never an invisible return hit.
      d.repeat=0;d.counter=.37;d.foresight=0;d.read=1.55;
      d.timer=max(d.timer,1.92);
      line(g,m,p.x,p.y,dir,268,42,.69-.04*g.duel.diff,.13,4);
      flare(g,m,"看破",1,80);g.emit("fx","block",m);
      return max(1,round(power*.23));
    }
  }
  return power;
}
export function reflect21(g,attacker,range){
  // Melee parry is handled by the normal guard cone. Extend the riposte
  // only if a remote caster/shot actually struck while the guard was gold.
  if(!attacker||!(g.mobs.length>0))return;
  let m=attacker;
  if(!m.duel?.boss){
    if(!Number.isFinite(attacker.vx)||!Number.isFinite(attacker.vy))return;
    let score=0;
    m=null;
    for(const o of g.mobs){
      if(o.hp<=0||o.phaseInv>0||o.type===7)continue;
      const n=dist(o,g.p)||1;
      const facing=(attacker.vx*(g.p.x-o.x)+attacker.vy*(g.p.y-o.y))/n;
      if(facing>score){score=facing;m=o;}
    }
  }
  if(!m||m.hp<=0||dist(m,g.p)<=range)return;
  g.damage(m,round(stats(g.s).atk*1.65),true,"parry");
  if(g.echo2)flare(g,m,"折返",0,106);
}
