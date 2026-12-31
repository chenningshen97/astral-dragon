import {initArms} from "./forms.js";
import {REGIONS,bitFor,chime,remember,visitor} from "./travel.js";
import {stats} from "./story.js";
import {dist,walk} from "./world.js";
import {cancelPose} from "./bond.js";
export const BLESSINGS=[
 ["惊雷","每四次攻击命中，追加一次等额伤害。"],
 ["凝霜","每次命中延缓敌人行动半秒。"],
 ["引火","伤害提升 28%。"],
 ["春泉","每清空一个房间，恢复 30% 生命。"],
 ["流岚","移动加快 22%，入场获得 3 秒无敌。"],
 ["回响","每次命中回复 3 点龙息。"],
 ["磐石","所受伤害降低 30%。"]
];
const rooms=[
 ["碎玉回廊",[0,4,0,1],"小心两侧夹击"],
 ["镜花庭",[1,1,6],"追上施法者"],
 ["青铜阵",[5,5,4],"绕到盾后打击"],
 ["霜牙径",[4,4,0,4],"躲避狼群扑击"],
 ["沉钟殿",[3],"绕背击破逆鳞"]
];
const sample=(len,rng)=>Math.min(len-1,Math.floor(rng()*len));
export function drawRooms(rng=Math.random){
  const bag=[0,1,2,3],out=[];
  for(let i=0;i<3;i++)out.push(bag.splice(sample(bag.length,rng),1)[0]);
  return [...out,4];
}
export function startRun(g,kind,rng=Math.random){
  const i=g.s.zone-4,bit=1<<i;
  if(!REGIONS[i]||g.run199||g.crossing||g.ko||g.arena||g.evoTrial||g.trial||g.nian)return false;
  if(kind==="boss" && !(g.s.odyssey.flags&bit))return false;
  if(kind==="dungeon"&&!(g.s.odyssey.finds&bit))return false;
  if(!["boss","flag","dungeon"].includes(kind))return false;
  g.run199={kind,i,rooms:kind==="dungeon"?drawRooms(rng):[4],stage:0,age:0,guard:0,choices:null,powers:0,hits:0,elapsed:0,zone:g.s.zone};
  spawnRoom(g);
  return true;
}
function calm(g){
  g.mobs.length=0;g.hazards.length=0;g.shots.length=0;g.queue.length=0;g.domains.length=0;
  const evolve=g.p.ars.evolve;
  g.p.ars=initArms(g.s);g.p.ars.evolve=evolve;g.p.buddy.burst=null;
  g.flow241?.reset();g.kLock241=g.kSpan241=g.p.skill=0;
  g.stop();g.darkNight=false;g.clearBossReport();
}
function spawnRoom(g){
  const r=g.run199,flag=r.kind==="flag",id=r.rooms[r.stage],boss=id===4&&!flag;
  calm(g);
  r.choices=null;r.age=0;
  g.objects=[];g.p.x=flag?990:754;g.p.y=flag?643:728;g.p.vx=g.p.vy=0;
  cancelPose(g.p);
  g.p.inv=Math.max(g.p.inv,r.powers&16?3:1.2);
  const types=flag?[[0,1,0],[4,1,4],[6,5,0]][r.i]:rooms[id][1];
  for(let i=0;i<types.length;i++){
    const a=6.283*i/types.length-1.57;
    const x=boss?758:(flag?931:752)+Math.cos(a)*(flag?274:344);
    const y=boss?379:(flag?578:492)+Math.sin(a)*(flag?198:187);
    const m=g.spawn(types[i],x,y,{noMutate:true,mode:boss?"storyBoss":"wild"});
    m.max=m.hp=Math.ceil(m.max*(boss?(1.05+.16*r.i+(r.kind==="dungeon"?.15:0)):1+.12*r.stage));
    m.cool=1.2+i*.21;
    if(boss){
      m.lord=r.kind==="boss"?r.i+1:3;
      m.seal={i:m.lord-1,left:0,delay:2.4,alt:false,flash:0};
    }
  }
  r.name=flag?"旗阵 · 留在金圈内":boss?(r.kind==="boss"?REGIONS[r.i].boss:"地宫镇守 · 无声") : rooms[id][0];
  g.note(r.name+"　·　"+(flag?"守住 8 秒，并击退来敌":rooms[id][2]));
  g.emit("fx","bellCall",g.p);
}
export function chooseBlessing(g,id){
  const r=g.run199;
  if(!r?.choices?.includes(id)||r.kind!=="dungeon"||r.stage>=3)return false;
  r.powers|=1<<id;
  if(id===3)heal(g,.3);
  r.stage++;
  spawnRoom(g);
  return true;
}
function heal(g,f){
  const max=stats(g.s).max;
  g.s.hp=Math.min(max,g.s.hp+Math.ceil(max*f));
}
function finish(g){
  const r=g.run199,s=g.s,o=s.odyssey,bit=bitFor(s.zone);
  const flag=r.kind==="flag",dungeon=r.kind==="dungeon";
  const first=flag?!(o.flags&bit):dungeon?!o.cleared:!(o.bosses&bit);
  calm(g);
  g.run199=null;
  if(flag)o.flags|=bit;
  else{
    if(s.nian.wins&&s.nian.follow)remember(s,8);
    if(dungeon){
      o.cleared=Math.min(1e6,o.cleared+1);
      const ticks=Math.ceil(r.elapsed*100);
      o.best=Math.min(ticks,o.best||ticks);
    }else o.bosses|=bit;
  }
  remember(s);
  const xp=(flag?43:dungeon?240:126)*(first?2:1),coins=flag?65:dungeon?420:200;
  if(!flag)g.grantGear({minRarity:dungeon?4:3,forceSet:true,tierBonus:.23});
  s.ore+=flag?3:dungeon?12:6;
  g.p.victory=1.8;
  g.p.streak=0;g.p.chain=0;
  g.refresh();g.reward(xp,coins);
  g.emit("fx","evolve",g.p);
  g.emit("journey","result",{title:flag?"灯火已升":dungeon?"星窟破晓":"龙君归寂",xp,coins,kind:r.kind,first,seconds:r.elapsed.toFixed(1),powers:r.powers});
}
export function abandon(g){
  if(!g.run199)return false;
  const z=g.s.zone;
  g.load(z);g.save();g.note("已撤出，未结算挑战奖励");return true;
}
export function expeditionHit(g,m,d){
  const r=g.run199;
  if(!r?.powers||r.choices||m.hp<=0||d<=0)return d;
  if(r.powers&1&&++r.hits%4===0){d*=2;g.emit("fx","bellBloom",m);}
  if(r.powers&2)m.slow=Math.max(.5,m.slow||0);
  if(r.powers&4)d*=1.28;
  if(r.powers&32)g.p.energy=Math.min(100,(g.p.energy||0)+3);
  return Math.round(d);
}
export function tickRun(g,dt,rng=Math.random){
  const r=g.run199;
  if(!r||g.ko||r.choices)return;
  r.age+=dt;r.elapsed+=dt;
  if(r.kind==="flag"){
    const inCircle=(g.p.x-991)**2+(g.p.y-628)**2<163**2;
    r.guard=Math.min(8,Math.max(0,r.guard+dt*(inCircle?1:-.45)));
    if(r.guard<8)return;
  }
  if(r.age<.36||g.mobs.some(m=>m.hp>0&&m.type!==7))return;
  if(r.powers&8)heal(g,.3);
  if(r.stage===r.rooms.length-1)return finish(g);
  const bag=BLESSINGS.map((_,i)=>i).filter(i=>!(r.powers&(1<<i)));
  r.choices=Array.from({length:3},()=>bag.splice(sample(bag.length,rng),1)[0]);
  calm(g);
  g.emit("journey","bless");
}
export function trailSite(g){
  const s=g.s,z=s.zone,o=s.odyssey;
  if(z<4)return null;
  if(g.run199||g.crossing)return;
  const bit=bitFor(z);
  const key=!(o.bells&bit)?"ring"+REGIONS[z-4].order[o.rung[z-4]]:!(o.finds&bit)?"cave":!(o.bosses&bit)?"flag":!(o.animals&bit)?"cross":z===6?"cave":"east";
  return g.objects.find(m=>m.road===key);
}
export function followTrail(g){
  if(g.s.zone<4)return g.guide();
  const target=trailSite(g);
  if(target)g.go(target);
}
export function purchase(g,id){
  const s=g.s,o=s.odyssey;
  if(g.run199||!g.objects.some(m=>m.road==="shop"&&dist(g.p,m)<111)||visitor(s)!==0)return false;
  const period=Math.floor(s.clock/60)+1;
  if(o.shop===period||![0,1,2].includes(id))return false;
  const cost=[12,18,40][id];
  if(s.coins<cost){g.note("金币不足");return false;}
  if(id===0&&s.potions>=98){g.note("请为两瓶药剂留出位置");return false;}
  s.coins-=cost;o.shop=period;
  if(id===0)s.potions=Math.min(99,s.potions+2);
  if(id===1)s.ore+=4;
  if(id===2)g.grantGear({minRarity:2});
  g.save();g.note(["收到两瓶药剂","收到四枚星矿","收到一件旅人珍藏"][id]);return true;
}
export function visitRoad(g,site){
  if(g.arena||g.nian||g.ko||g.run199||g.crossing||g.trial||g.evoTrial||g.parade)return false;
  const spot=g.objects.find(v=>v.road===site.road&&v.id===site.id);
  if(!spot||dist(g.p,spot)>110)return false;
  const s=g.s,z=s.zone,o=s.odyssey,i=z-4,bit=bitFor(z),r=REGIONS[i],key=spot.road;
  if(spot.to>=0){
    const follow=g.guiding;
    g.change(spot.to);
    if(follow&&!g.guiding)g.guide();
    return true;
  }
  if(key==="bath"){g.emit("journey","onsen");return true;}
  if(!r)return false;
  if(key.startsWith("ring")){
    g.note(chime(s,+key.at(-1)));g.emit("fx","bellStep",spot);
    if(o.bells&bit){g.emit("fx","evolve",spot);g.reward(30,48);}
  }else if(key==="shop")g.emit("journey","shop");
  else if(key==="bard"){
    if(!(o.events&bit)){o.events|=bit;g.reward(22,32);}
    g.emit("talk",[["n","竹音收起了笛子。「"+r.hint+"」"],["h","三声铃响之后，隐窟就会出现。"],["n","「对了，去西边的秘径找找，"+r.animal+"一直在等你呢。」"]]);
  }else if(key==="flag")return g.emit("journey",o.flags&bit?"boss":"flag");
  else if(key==="cave"){
    if(!(o.bells&bit))return g.note("先按正确的顺序叩响三铃");
    if(o.finds&bit)return g.emit("journey","dungeon");
    return g.emit("journey","relic");
  }else if(key==="cross"){
    if(g.p.attack||g.p.fly||g.p.flying||g.p.dragonForm||g.p.dash||g.p.art||g.p.cast||g.p.buddy.burst)return g.note("收招、落地后再出发");
    g.stop();cancelPose(g.p);
    g.p.vx=g.p.vy=0;g.p.x=433;g.p.y=623;
    g.crossing={i,age:0,t:0,side:0,hit:0,flight:{flying:true,vx:0,vy:-186}};
    g.note("循着两枚金色星环，寻找"+r.animal);
  }else if(key==="animal"){
    const active=weatherGift(s);
    if(active&&!(o.events&(8<<i))){
      o.events|=8<<i;g.reward(60,88);g.note(r.weather+"　·　灵兽赠礼 +88 金币");
    }else g.note(r.animal+"轻轻蹭了蹭你。"+(active?"它已经把礼物送给你啦。":"在"+r.weather+"时来找它吧。"));
  }
  g.refresh();g.save();return true;
}
export function weatherGift(s){
  const t=Math.floor((s.clock+(s.cottage.offset||0))/60);
  return s.zone===4?t%4===2||t%4===3:s.zone===5?t%5===0||t%5===3:t%3===1;
}
export function takeRelic(g){
  const o=g.s.odyssey,bit=bitFor(g.s.zone);
  if(!g.objects.some(v=>v.road==="cave"&&dist(g.p,v)<111)||g.run199||!(o.bells&bit)||o.finds&bit)return false;
  o.finds|=bit;
  g.grantGear({minRarity:3});g.s.ore+=6;g.reward(75,98);g.refresh();
  g.note("隐窟宝箱　·　星矿 +6，星窟挑战开启");return true;
}
export function tickCross(g,dt,input){
  const a=g.crossing,p=g.p;
  a.age+=dt;
  if(a.flight)a.flight.vx=(input.x||0)*170;
  const speed=a.i===0?.32:a.i===1?.26:.39;
  a.t=Math.min(1,a.t+dt*(input.y<0?speed:a.i===2?.19:0));
  a.side=Math.max(-67,Math.min(67,a.side+dt*((input.x||0)*153+(a.i===0?Math.sin(a.age*4)*17:0))));
  const x=433+a.side,y=623-a.t*264;
  if(walk(g.s.zone,x,y)){p.x=x;p.y=y;}
  p.dir.y=-1;p.dir.x=0;
  if(Math.abs(a.t-.32)<.086&&Math.abs(a.side+37)<26)a.hit|=1;
  if(Math.abs(a.t-.72)<.086&&Math.abs(a.side-37)<26)a.hit|=2;
  if(a.t===1||a.age>22){
    g.crossing=null;const o=g.s.odyssey,b=1<<a.i;
    if(a.hit===3&&a.t===1){
      if(!(o.animals&b)){o.animals|=b;g.emit("fx","level",p);g.reward(55,78);}
      g.note("循着星光，找到了"+REGIONS[a.i].animal+"！");g.refresh();
    }else g.note("还差一圈星光。回到秘径可以再来一次");
  }
}

// World-space boundaries are shared with the painter. Once telegraphed,
// seals stay in place, even if a player dashes past the caster.
export const SEALS=[
  {title:"篁风三叠",hint:"侧身避开三道风刃",half:42,spacing:164,length:390,wind:1.14},
  {title:"白鹿凝霜",hint:"贴近霜心，或退到外圈",inner:78,outer:225,wind:1.34},
  {title:"星弦交错",hint:"避开两道交叉的星弦",half:51,length:375,wind:1.2}
];
export function inSeal(a,p){
  const d=SEALS[a.i],dx=p.x-a.x,dy=p.y-a.y;
  if(a.i===1){
    const q=dx*dx+dy*dy;
    return q>=d.inner*d.inner&&q<=d.outer*d.outer;
  }
  const x=Math.abs(dx*a.cos+dy*a.sin),y=Math.abs(dy*a.cos-dx*a.sin);
  return a.i===0 ? y<=d.length&&(x<=d.half||Math.abs(x-d.spacing)<=d.half)
    : (x<=d.half&&y<=d.length)||(y<=d.half&&x<=d.length);
}
export function lordCast(g,m,dt){
  const a=m.seal,d=SEALS[a.i];
  if(m.nightSeal||m.coreShield||m.broken||m.phaseInv>0||m.hp<=0){
    a.left=0;a.delay=Math.max(a.delay,2);return false;
  }
  if(a.left>0){
    a.left=Math.max(0,a.left-dt);
    if(!a.left){
      a.flash=.29;
      a.delay=9;
      m.cool=.89;
      g.emit("fx","bellBloom",a);
      if(inSeal(a,g.p))g.hurt(Math.round(m.dmg*1.18),m);
    }
    return true;
  }
  a.flash=Math.max(0,a.flash-dt);
  a.delay-=dt;
  if(a.delay>0||m.wind>0||m.rush>0||m.fanSweep>0||m.pounce>0||m.stun>0||g.hazards.length)return false;
  a.left=d.wind;
  a.x=g.p.x;a.y=g.p.y;
  a.angle=a.i===2?Math.PI/4:a.i===0?(a.alt?.26:-.26):0;
  a.alt=!a.alt;a.cos=Math.cos(a.angle);a.sin=Math.sin(a.angle);
  g.emit("fx","bellStep",a);
  g.note(d.title+"　·　"+d.hint);
  return true;
}
