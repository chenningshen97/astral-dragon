// Rail hunts run in the parent's fixed-step clock. Coordinates are contact
// points on the floor; both warning art and hit tests read the same masks.
import {relicStats250} from "./relic250.js";
import {factor250,drain250,ward250,armour250} from "./combat250.js";
import {pause242,pressure242,impactTime242,tuning242,Lens242} from "./tempo242.js";
import {record244} from "./academyData244.js";
import {Flow241} from "./flow241.js";
import {skills241,codes241 as skillCodes} from "./flowData241.js";
import {getDifficultyPreset} from "./difficulty.js";
import {masteryCredit,masteryFactor,masteryGain} from "./mastery230.js";
import {drawHunt,prepareHunt} from "./huntArt240.js";
import {DUETS,duetIndex} from "./huntUnion240.js";

const {abs,min,max,sin,cos,PI,hypot,round,log2}=Math;
const clamp=(x,lo,hi)=>min(hi,max(lo,x));
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const regionArt=[1,2,0,4,3,5];
export const QUARRY=[
 {name:"赤焰魔龙",ink:"#ff9670",parts:["熔角","焰翼","刃尾"],moves:["lava","dive","sweep","dive"]},
 {name:"月蚀妖狐",ink:"#ffaad8",parts:["镜铃","幻尾"],moves:["mirror","sweep","moon","mirror"]},
 {name:"千年树灵",ink:"#9df1bb",parts:["藤冠","心根"],moves:["snare","bloom","sweep","snare"]},
 {name:"沙海巨蛇",ink:"#ffd783",parts:["沙冠","毒牙"],moves:["dust","gulp","dust","sweep"]},
 {name:"堕落星神",ink:"#9adaff",parts:["隙翼","天轮"],moves:["rift","meteor","moon","rift"]},
 {name:"太古噬界兽",ink:"#d8aeff",parts:["幽角","昼翼","渊尾"],moves:["rift","gulp","lava","dive","dust","eclipse"]}
];
const finalPatterns=[["rift","dive","sweep"],["mirror","moon","snare"],["gulp","meteor","dust"],["eclipse","dive","rift","eclipse"]];
export const rites=[
 {name:"御剑飞星",reach:182,speed:.279,base:43,range:580,cd:5,duration:1.06,hits:[.29,.39,.49,.59,.69,.79],power:41},
 {name:"千影回刃",reach:149,speed:.178,base:28,range:385,cd:4.5,duration:.92,hits:[.14,.25,.36,.47,.58,.69],power:38},
 {name:"破晓贯虹",reach:249,speed:.35,base:50,range:540,cd:4.9,duration:.82,hits:[.58],power:244},
 {name:"霜火星域",reach:452,speed:.375,base:50,range:690,cd:5.8,duration:1.6,hits:[.18,.32,.46,.6,.74,.88],power:47},
 {name:"居合返月",reach:196,speed:.31,base:48,range:345,cd:4.4,duration:.8,hits:[.53],power:223},
 {name:"裂地崩山",reach:192,speed:.507,base:79,range:295,cd:5.3,duration:.93,hits:[.63],power:263}
];
// K keeps its original strike timings and trajectory. Changing blades
// never buys back either a K or a form-specific skill cooldown.
for(const r of rites){
 r.cd=Math.round(r.cd*1150)/1000;
 r.power*=1.35;
}
const fullLife=[20700,31700,37500,42300,48200,76500];
export const hudKeys241=["KeyJ","KeyU","KeyI","KeyO","KeyL","KeyK","Space","KeyY"];
export function huntHotkey(x,y){
 if(y<690||y>806)return null;
 if(x>=22&&x<298&&y>=723)return "Digit"+(1+Math.floor((x-22)/46));
 const i=Math.floor((x-315)/138);
 return i>=0&&i<hudKeys241.length?hudKeys241[i]:null;
}
export const commands={mirror:"月镜 · 避开光束与分身",sweep:"横扫 · 退至圈外",moon:"月蚀 · 留在内圈",lava:"熔火 · 躲避落石",dive:"俯冲 · 侧向闪避",snare:"缠足 · 小心根须",bloom:"汲血 · 闪开阻止治疗",gulp:"潜沙 · 远离漩涡",dust:"沙暴 · 避开风道",rift:"星隙 · 避开十字",meteor:"星陨 · 持续移动",eclipse:"吞界 · 穿过裂隙"};
const CHROMA=["#9efbe2","#bcdfff","#ffb47d","#d1a6ff"];
const delayKeys=["inv","guard","dodge","evade","openTime","resist","duetCD","slow","dashCD","cool","wait","flash","quake","labelTime","switchCD","root","brave","counter","down","lock","clash","ward","shield","domainCD","domain","finisher","pause","petJump"];
const prealloc=(n)=>Array.from({length:n},()=>({age:0,life:0}));
function hazard(){return {x:0,y:0,r:0,inner:0,beam:false,dx:0,dy:0,len:0};}
export function danger240(a,p){
 const x=p.x-a.x,y=p.y-a.y;
 if(!a.beam){const d=hypot(x,y);return d<=a.r&&d>=a.inner;}
 const along=clamp(x*a.dx+y*a.dy,0,a.len);
 return hypot(x-along*a.dx,y-along*a.dy)<=a.r;
}
export class Hunt240{
 constructor(region,api){
  this.api=api;this.keys=Object.create(null);
  this.id=regionArt[region]??1;this.artwork=prepareHunt(api,this.id);this.info=QUARRY[this.id];this.gate=this.id===5?4:2;
  this.level=clamp(api.s?.level||1,1,9999);
  this.diff=getDifficultyPreset(api.difficulty||"adventure");
  this.p={x:430,y:563,face:1,vx:0,vy:0,stride:0,run:0};
  this.b={x:920,y:501,face:-1,run:0};
  this.blade=clamp(api.d.blade|0,0,5);
  const pair=api.d.pair||[0,1],m=clamp(pair[0]|0,0,3),n=clamp(pair[1]|0,0,3);
  this.pair=[m,n===m?(m+1)%4:n];
  this.combo=duetIndex(...this.pair);this.duet=DUETS[this.combo];this.qilin=api.d.hatched===3;
  // A bounded share of existing training keeps early saves viable without
  // turning late-game sets into a one-hit win. Story HP is never borrowed.
  const growth=log2(1+(this.level-1)/6);
  this.hp=this.max=round((fullLife[region]||fullLife[0])*this.diff.hpMult*(1+.092*growth));
  this.gear250=relicStats250(api.s);
  this.vitality=this.life=round((154+growth*5)*(1+this.gear250.hp));
  this.power=1+.10*growth;
  const plate=round((region===5?3050:2470+region*197)*this.diff.poiseMult*(1+.09*growth));
  this.limbs=this.info.parts.map((name,i)=>({name,x:this.b.x,y:this.b.y,
    hp:plate,max:plate,flash:0,i}));
  this.pools=prealloc(7);this.masks=Array.from({length:6},hazard);
  this.zones=0;this.stage=1;this.age=this.t=this.elapsed=this.timer=this.sequence=this.cycle=0;
  this.petTimer=1.7;this.petTurn=0;this.after=null;this.walk=null;this.follow=false;this.cue="";this.lead=0;this.next=1.24;
  this.result=null;this.final=0;this.ended=false;
  this.serial242=this.focus242=this.fraction242=this.jBuffer242=0;
  this.cine242=new Lens242();this.fade242={form:0,age:0,size:195,angle:0,grand242:true};
  this.cue242={};this.hurtTimer=0;this.hold=0;this.chain=0;this.energy=58;
  this.slash=null;this.art=null;this.union=null;this.aim=null;
  this.shards=prealloc(168);this.nums=prealloc(14);this.si=this.ni=0;
  this.effects=0;this.hits=this.blocks=this.executions=this.broken=0;
  for(const k of delayKeys)this[k]=0;
  // Each limb is an aim point on the *same* enemy. One proxy retains the
  // elemental and reaction state when a limb breaks or the hero moves.
  this.direction={x:0,y:0};
  this.mark={x:0,y:0,r:42,hp:this.hp,max:this.max,boss:true,face:-1};
  this.targets=[this.mark];
  this.hoverId=-1;this.pointerCode=null;
  this.flow241=new Flow241({
   s:api.s,player:()=>this.p,weapon:()=>this.blade,targets:()=>this.targets,boss:()=>true,
   direction:()=>this.direction,
   move:(x,y)=>{this.p.x=clamp(x,76,1364);this.p.y=clamp(y,337,683);this.target();},
   strike:(m,power,cast,effect)=>this.skillHit(power,cast,effect),
   sound:(kind,id,n)=>this.api.sound?.(kind,id,n),
   cooldown:()=>max(.55,1-this.gear250.cool),
   heal:f=>{this.life=min(this.vitality,this.life+round(f*this.vitality*(1+this.gear250.heal)));},
   canCast:()=>this.canCast(),
   cut243:()=>{this.jBuffer242=0;this.wait=0;this.attack();},
   onStart:cast=>{
    cast.serial=++this.serial242;this.castAim=this.aim;this.slash=null;this.wait=0;
    if(abs(cast.dx)>.02)this.p.face=cast.dx<0?-1:1;
    this.note(skills241[cast.id].name,.84);
   }
  });
  this.note("走近金色印记，长按 J 击破"+this.limbs[0].name,2.8);
  this.target();
 }
 sound(key){this.api.sound?.(key);}
 blur(){
  this.follow=false;this.walk=null;this.jBuffer242=0;this.keys=Object.create(null);
  this.pointerCode=null;this.hoverId=-1;
  this.flow241.extreme.pending=null;this.flow241.weave.drop();this.flow241.release(3);
 }
 canCast(){
  return this.result===null&&!this.dodge&&!this.finisher&&!this.art&&!this.lock&&!this.union;
 }
 skillHit(power,cast,effect){
  if(this.lock||this.result!==null)return false;
  const slot=cast?.slot,blade=cast?.w??this.blade;
  const heavy=!!(effect?.critical||power>=3.6||slot===3&&power>=1.4);
  // Normalize multi-cut styles by swing cadence; massive weapons still
  // land heavier hits. A launcher deals poise damage without moving a boss.
  const base=35+.25*rites[blade].base;
  const poise=min(4,max(.25,effect?.breakPower||1));
  this.strike(base*power,this.aim,heavy,!effect?.extra244,poise,blade,true,cast,effect?.passive242,effect?.critical);
  if(this.result!==null||this.lock)return;
  if(effect?.slow)this.slow=max(this.slow,min(2.4,effect.slow));
  if(effect?.stun&&!this.resist){
   this.pause=max(this.pause,min(.65,effect.stun));
   this.resist=6;
  }
 }
 aimKeys(){
  this.direction.x=+!!this.keys.KeyD-+!!this.keys.KeyA;
  this.direction.y=+!!this.keys.KeyS-+!!this.keys.KeyW;
 }
 useSlot(i){
  this.aimKeys();this.target();
  if(this.flow241.extreme.input(this.flow241,i))return true;
  if(this.blade===1&&this.flow241.weave.press(this.flow241,i))return true;
  if(this.flow241.cd[this.blade*4+i]<=.19)this.flow241.rhythm.press(this.flow241,i,this.wait,this.slash?.duration||0);
  return this.flow241.start(i);
 }
 note(label,d=1.25){this.label=label;this.labelTime=d;}
 target(){
  const {b,p}=this;
  let aim=b,near=1e4;
  for(const part of this.limbs){
   const dir=part.i===0?b.face:part.i===1?-b.face:0;
   part.x=b.x+dir*95;part.y=b.y-(part.i===0?53:part.i===1?88:-6);
   const r=dist(p,part);
   if(part.hp>0&&r<near&&!this.down){aim=part;near=r;}
  }
  // A dash can carry Lumi past the boss between the two strike beats.
  // Keep the original part until the technique ends or that part breaks.
  if(this.flow241.cast&&this.castAim?.hp&&!this.down)aim=this.castAim;
  this.aim=aim;
  this.mark.x=aim.x;this.mark.y=aim.y;this.mark.hp=this.hp;this.mark.face=b.face;
  return dist(aim,p);
 }
 key(code,down){
  const slot=skillCodes.indexOf(code);
  if(!down){this.keys[code]=false;if(slot>=0)this.flow241.release(slot);return;}
  if(this.result!==null||this.keys[code])return;
  this.keys[code]=true;
  if(this.union||this.finisher||this.lock)return;
  if(slot>=0){
   this.useSlot(slot);
   return;
  }
  const {p,b}=this;
  if(code==="Space"||code==="KeyK"||code==="KeyF"||code==="KeyY"){
   this.flow241.extreme.input(this.flow241,code==="Space"?-3:code==="KeyK"?4:-4);
   this.flow241.weave.drop();
  }
  if(code==="Space"&&!this.dashCD){
   if(!this.flow241.cancel(false))return;
   this.evade=.255;this.dangerOnDash=false;
   if(this.cue&&this.timer<=.255)for(let i=0;i<this.zones;i++){
    if(danger240(this.masks[i],p))this.dangerOnDash=true;
   }
   const x=+!!this.keys.KeyD-+!!this.keys.KeyA,y=+!!this.keys.KeyS-+!!this.keys.KeyW;
   const n=hypot(x,y)||1;
   this.dx=x||y?x/n:(b.x>p.x?-1:1);this.dy=y/n;
   this.dodge=.19;this.inv=.31;this.dashCD=.8;this.root=0;
   this.art=this.slash=null;this.wait=.15;
   this.sound("bellStep");this.spray(p.x,p.y,10,"#cfecff");
   return;
  }
  if(this.dodge)return;
  if(code==="KeyJ"){
   const f=this.flow241;
   if(f.extreme.input(f,-1))return;
   if(this.blade===1&&f.weave.press(f,-1))return;
   f.rhythm.press(f,-1,this.wait,this.slash?.duration||0);
   if(f.cast&&!f.cast.holding&&f.cast.u>=(f.cast.slot===3?.87:.76)&&f.cast.hits===f.cast.beats.length)f.cancel(true);
   if(this.wait>0&&this.wait<=.16||f.cast&&!f.cast.holding&&f.cast.duration-f.cast.age<=.16)this.jBuffer242=.19;
  }
  if(this.flow241.cast){
   const f=this.flow241,c=f.cast;
   if(/^Digit[1-6]$/.test(code)&&!this.switchCD&&+code[5]!==this.blade+1&&c.slot!==3&&c.u>.8&&c.hits===c.beats.length&&f.rhythm.hit){
    f.cancel(true);this.counter=.58;
   }else return;
  }
  if((code==="KeyF"||code==="KeyY")&&this.down){
   if(dist(p,b)>246)return this.note("靠近倒地的首领，按 Y 处决");
   this.flow241.cancel(true);this.finisher=.8;this.down=0;this.art=this.slash=null;
   this.fx=p.x;this.fy=p.y;this.doneHit=false;this.sound("ring219");return;
  }
  if(this.art)return;
  if(/^Digit[1-6]$/.test(code)&&!this.switchCD){
   const next=Number(code.slice(-1))-1;
   if(next!==this.blade){
    this.api.d.blade=this.blade=next;this.flow241.sync();
    this.switchCD=.32;this.slash=null;this.sound("bellPet");
    this.note(rites[next].name,.9);
   }
  }
  if(code==="KeyK"&&!this.cool){
   const k=this.blade,r=rites[k],range=this.target();
   if(range>r.range)return this.note("再近一点，进入觉醒范围");
   const u=this.aim;p.face=u.x>p.x?1:-1;
   this.art={k,x:p.x,y:p.y,aim:u,age:0,hit:0,duration:r.duration,flip:p.face};
   this.slash=null;this.cool=r.cd;this.wait=r.duration;
   if(k===4)this.guard=.47;
   this.note(r.name,.96);this.api.sound?.("swing242",k,0);
   return;
  }
  if(code==="KeyJ"&&!this.wait)this.attack();
 }
 attack(){
  const r=rites[this.blade];
  const gap=this.target(),follow=this.blade===1&&this.flow241.weave.ticket===-1;
  if(gap>r.reach+(follow?65:0)){if(!this.labelTime)this.note("接近金色印记再攻击",.82);return;}
  this.p.face=this.aim.x>this.p.x?1:-1;
  this.chain=(this.chain+1)%5;
  const duration=r.speed/this.flow241.haste;
  this.slash={age:0,duration,hit:false,aim:this.aim,k:this.blade,flip:this.p.face,chain:this.chain};
  this.slash.step245=follow?clamp(gap-r.reach+12,0,65):0;
  this.wait=duration;this.jBuffer242=0;
  this.flow241.rhythm.start(this.flow241,-1,++this.serial242);
  this.slash.boost245=this.flow241.weave.boost245;
  this.api.sound?.("swing242",this.blade,this.chain);
 }
 spray(x,y,n,color){
  for(let i=0;i<(this.api.lite?min(n,5):n);i++){
   const p=this.shards[this.si++%this.shards.length],a=this.t+i*2.4,v=80+(i*97)%397;
   p.x=x;p.y=y;p.vx=v*cos(a);p.vy=v*sin(a)-92;p.ink=color;p.age=p.life=.24+(i%5)*.069;
  }
 }
 feedback(x,y,label,ink,big=false){
  const n=this.nums[this.ni++%this.nums.length];
  n.x=x;n.y=y;n.label=label;n.ink=ink;n.big=big;n.age=n.life=big?.84:.65;
 }
 sparkStep(h){
  for(const p of this.shards)if(p.age>0){p.age-=h;p.x+=p.vx*h;p.y+=p.vy*h;p.vy+=440*h;}
  for(const q of this.nums)if(q.age>0)q.age-=h;
 }
 clearCast(){
  this.cue="";this.timer=this.zones=0;
  for(const p of this.pools)p.age=0;
 }
 end(ok){
  if(this.result!==null)return;
  if(ok){
   const e=this.fade242;
   e.form=this.blade;e.age=.85;e.angle=Math.atan2(this.b.y-this.p.y,this.b.x-this.p.x);
   e.element242=this.flow241.cast?.slot??3;
   this.cine242.follow(this.b.x,this.b.y,.55);
  }
  for(let w=0;w<6;w++)record244(this.api.s,w,this.flow241.extreme.stats[w]);
  this.result=ok;this.final=ok?1.1:1.48;this.clearCast();
  this.mark.hp=0;this.art=this.slash=null;this.blur();this.sound(ok?"level":"heart219");
 }
 strike(amount,item=this.aim,heavy=false,hero=false,poise=1,blade=this.blade,skill=false,cast=null,passive=false,critical=false){
  if(this.result!==null||this.lock)return;
  const {s}=this.api,aim=item?.hp>0?item:this.b;
  const power=masteryFactor(s,blade,this.hp/this.max,dist(this.p,aim)>150,!!this.counter,heavy||skill,this.pair[0],this.life<this.vitality*.5);
  const breakable=aim!==this.b&&!this.down;
  const exposed=hero&&!skill&&this.flow241.exposed(this.mark);
  const hurt=this.down||this.finisher?1.5:this.openTime?1.22:1;
  let hit=round(amount*this.power*power*hurt*(this.brave?1.18:1)*(exposed?1.18:1));
  const direct=hero&&!passive||passive&&cast?.slot===3||this.finisher&&this.doneHit&&heavy;
  if(direct){
   const gear=this.gear250,art=skill||!!this.art;
   const proc=!critical&&gear.crit>0&&Math.random()<gear.crit;
   const factor=factor250(this.flow241,blade,critical||proc,art,this.hp<this.max*.4,passive||blade===4&&cast?.slot===3);
   hit=round(hit*factor*(1+gear.atk)*(art?1+gear.skill:1)*(proc?1.4+gear.critical:critical?1+gear.critical/1.4:1));
  }
  const accent=cast&&!passive?(cast.hits===cast.beats.length?2:cast.hits===1?1:0):0;
  if(hero&&!passive){
   const meta=this.cue242;
   meta.form=blade;meta.finisher=cast?cast.slot===3&&accent===2:heavy;
   meta.weave245=!!cast?.dance243;
   meta.perfect242=cast?.parried===2;
   if(meta.perfect242)this.focus242=.155;
   meta.chargeTier=cast?.id===23?cast.stage:0;
   meta.slot241=cast?.slot;meta.accent241=accent;meta.direct242=true;
   meta.linked242=!!(cast||this.slash)&&this.flow241.rhythm.contact(this.flow241,cast?.serial??this.serial242,this.mark);
   if(meta.linked242){this.energy=min(100,this.energy+6);this.note("完美衔接　·　破甲增强",.7);}
   if(!skill&&blade===this.blade)this.flow241.extreme.hit(this.flow241,this.mark,null,this.art?"pierce":"sword");
   poise*=pressure242(blade,"sword",meta,dist(this.p,aim),this.flow241.exposed(this.mark));
   const stop=cast?impactTime242(meta,"spell",heavy):this.art?(heavy?pause242(blade,true):this.art.hit===1?.013:0):pause242(blade,this.chain===0,heavy);
   if(stop>0){
    this.cine242.tap(Math.atan2(aim.y-this.p.y,aim.x-this.p.x),blade);
    this.hold=max(this.hold,min(.125,tuning242.stop*stop));
   }
  }
  if(hero){
   masteryCredit(s,blade);
   this.energy=min(100,this.energy+(heavy?3:4.5)*masteryGain(s,blade));
   this.hits++;
  }
  if(breakable){
   aim.hp=max(0,aim.hp-round(hit*poise));aim.flash=.15;
   if(!aim.hp){
    this.cine242.follow(aim.x,aim.y,.37);this.broken++;this.down=2.9;this.clearCast();this.next=1.25;
    this.note(aim.name+"已破　·　靠近按 Y 处决",2.9);
    if(!this.limbs.some(a=>a.hp))this.openTime=12;
    this.callQilin();
    this.spray(aim.x,aim.y,33,this.info.ink);this.sound("break219");this.quake=.17;
   }
  }
  const limit=round(this.max*(1-this.stage/this.gate));
  hit=min(this.hp-limit,hit);this.hp-=hit;this.mark.hp=this.hp;
  if(direct)this.life=min(this.vitality,this.life+drain250(this.flow241,blade,hit));
  this.flash=heavy?.134:.087;this.quake=max(this.quake,heavy?.09:.029);

  this.feedback(aim.x+((this.ni*43)%60-30),aim.y-95,hit,heavy?"#ffdd87":"#fff7df",heavy);
  this.spray(aim.x,aim.y-37,heavy?16:5,heavy?"#ffdc8b":"#b4f5ff");
  if(this.hp===0)return this.end(true);
  if(this.hp<=limit){
   this.flow241.weave.drop();this.stage++;this.cycle=0;this.clearCast();this.lock=.57;this.next=.76;
   this.life=min(this.vitality,this.life+12);this.quake=.12;
   this.note("第 "+this.stage+" 阶段　·　星轨回响，生命 +12",1.35);
   this.sound("surf219");
  }
 }
 callQilin(){
  if(!this.qilin||this.domainCD||this.result!==null)return;
  this.domain=5.2;this.domainCD=19;this.rain=0;this.sound("bellCall");
 }
 perfect(block){
  this.counter=1.65;this.energy=min(100,this.energy+(block?24:16));
  this.life=min(this.vitality,this.life+(block?12:7));
  this.hold=.056*tuning242.stop;this.inv=.36;
  if(block){this.blocks++;this.flow241.ascend.perfect(this.flow241);}
  else this.flow241.dodge();
  this.callQilin();
  this.note(block?"星反　·　精准格挡":"瞬身　·　完美闪避",.93);
  this.spray(this.p.x,this.p.y-45,21,"#f2ffca");this.sound("steel219");
 }
 hurt(power,pool=false){
  if(this.result!==null||this.inv||this.hurtTimer)return false;
  if(this.guard){
   this.guard=0;this.perfect(true);
   this.strike(119,this.aim,true);return false;
  }
  const amount=power*this.diff.atkMult*(this.shield?.47:1)*(this.art?.k===5?.55:1);
  const barrier=this.flow241.cast?.id===21||armour250(this.flow241);
  const counter=this.flow241.cast?.id===17;
  const after=this.flow241.defend(amount,this.mark);
  if(after<=0){
   if(counter)this.perfect(true);
   return false;
  }
  const dmg=max(1,round(after*ward250(this.flow241)));
  if(!armour250(this.flow241))this.flow241.extreme.hurt();
  this.flow241.ascend.focus=0;
  this.flow241.weave.drop("受击");this.life=max(0,this.life-dmg);this.hurtTimer=.49;this.quake=barrier?.035:.11;
  if(!pool&&this.cue==="snare"&&!barrier)this.root=.74;
  this.feedback(this.p.x,this.p.y-138,"−"+dmg,barrier?"#ffe59e":"#ff8e95",true);
  this.sound(barrier?"steel219":"heart219");if(!this.life)this.end(false);
  return !barrier;
 }
 hover(x,y){
  this.hoverId=hudKeys241.indexOf(huntHotkey(x,y));
 }
 pointer(x,y,down=true){
  if(this.pointerCode){
   this.key(this.pointerCode,false);
   this.pointerCode=null;
  }
  if(!down||this.result!==null)return;
  if(y>=690){
   const code=huntHotkey(x,y);
   if(code){
    this.key(code,true);
    if(code==="KeyJ"||code==="KeyL")this.pointerCode=code;
    else this.key(code,false);
   }
   return;
  }
  const z=1+this.cine242.zoom*tuning242.shake;
  x=720+(x-720)/z+this.cine242.x*tuning242.shake;y=405+(y-405)/z+this.cine242.y*tuning242.shake;
  if(hypot(x-this.b.x,y-(this.b.y-137))<176){
   if(this.down&&dist(this.p,this.b)<246){this.key("KeyF",true);this.key("KeyF",false);}
   else this.follow=true;
   this.walk=null;return;
  }
  this.follow=false;this.walk={x:clamp(x,80,1360),y:clamp(y,340,680)};
 }
 zone(x,y,r,inner=0){
  const m=this.masks[this.zones++];
  m.x=x;m.y=y;m.r=r;m.inner=inner;m.beam=false;
  return m;
 }
 beam(x,y,tx,ty,r){
  const m=this.zone(x,y,r);
  m.len=hypot(tx-x,ty-y)||1;
  m.dx=(tx-x)/m.len;m.dy=(ty-y)/m.len;m.beam=true;
 }
 windup(){
  const {p,b,limbs}=this;
  const set=this.id===5?finalPatterns[this.stage-1]:this.info.moves;
  this.cue=set[this.cycle++%set.length];
  const one=!!limbs[0].hp,two=!!limbs[1].hp,tail=!!limbs[2]?.hp;
  this.lead=(1.11-(this.stage-1)*.074)*this.diff.cadenceMult;
  this.zones=0;this.sequence++;
  switch(this.cue){
   case "mirror":{
    this.beam(b.x,b.y,p.x,p.y,two?73:53);
    this.mirrorX=b.x>720?b.x-446:b.x+446;
    if(two)this.zone(this.mirrorX,b.y,122);
    if(one)this.zone(b.x,b.y,124);
    break;
   }
   case "snare":case "meteor":case "lava":{
    const nr=(one?3:2)+(this.stage>1?2:0);
    for(let i=0;i<nr;i++){
     const x=!i?p.x:i===1?b.x:140+(this.sequence*527+i*331)%1160;
     const y=!i?p.y:i===1?b.y:365+(this.sequence*67+i*221)%305;
     this.zone(x,y,this.cue==="snare"?125:103);
    }
    break;
   }
   case "sweep":this.zone(b.x,b.y,(this.id===0?tail:two)?242:179);break;
   case "moon":this.zone(b.x,b.y,one?568:401,one?169:228);break;
   case "bloom":this.zone(p.x,p.y,two?192:135);break;
   case "gulp":this.zone(p.x,p.y,two?174:130);this.lead+=.15;break;
   case "dust":{
    for(let i=one?-1:0;i<=1;i++)this.beam(p.x-87+266*i,287,p.x+87+266*i,724,60);
    break;
   }
   case "rift":{
    this.beam(p.x,291,p.x,725,79);
    if(one)this.beam(40,p.y,1400,p.y,54);
    break;
   }
   case "dive":{
    const a=Math.atan2(p.y-b.y,p.x-b.x);
    this.beam(b.x,b.y,clamp(p.x+cos(a)*160,169,1271),clamp(p.y+sin(a)*160,395,640),two?96:63);
    break;
   }
   case "eclipse":{
    this.zone(720,510,615,tail?166:223);
    this.beam(720,270,720,730,two?49:30);
    this.lead+=.5;break;
   }
  }
  this.timer=this.lead;this.sound("ring219");
 }
 resolve(){
  const {cue,p,b}=this;
  let hit=false;
  for(let i=0;i<this.zones;i++){
   const a=this.masks[i];
   if(danger240(a,p))hit=true;
   if(cue==="lava"||cue==="snare"){
    const v=this.pools[i];
    v.x=a.x;v.y=a.y;v.r=a.r*.71;v.age=v.life=cue==="lava"?2.8:1.75;
   }
  }
  this.after=cue;this.clash=.35;
  this.sound(cue==="dive"||cue==="rift"?"break219":"surf219");
  if(cue==="gulp"||cue==="dive"){
   const a=this.masks[0];this.fromX=b.x;this.fromY=b.y;
   b.x=clamp(a.x+(a.beam?a.dx*a.len:0),169,1271);
   b.y=clamp(a.y+(a.beam?a.dy*a.len:0),395,640);
   this.target();
  }
  const precise=this.evade>0&&(hit||this.dangerOnDash);
  this.evade=0;this.dangerOnDash=false;
  if(precise)this.perfect(false);
  this.timer=0;this.next=(1.34-.12*this.stage+.075*min(this.limbs.length,this.broken))*this.diff.cadenceMult;
  const drained=hit&&this.hurt((cue==="gulp"||cue==="eclipse"?35:22)+this.stage*2);
  // A bloom must actually drain Lumi. Walking, dodging or guarding out
  // of it prevents healing for every weapon, without a compulsory parry.
  if(cue==="bloom"&&this.limbs[1].hp&&drained&&this.result===null){
   const heal=min(round(this.max*.017),round(this.max*(1-(this.stage-1)/this.gate))-this.hp);
   if(heal>0){this.hp+=heal;this.mark.hp=this.hp;this.feedback(b.x,b.y-221,"+"+heal,"#8affba",true);}
  }
  this.cue="";
 }
 move(h){
  const {p,b,keys}=this;
  let dx=+!!keys.KeyD-+!!keys.KeyA,dy=+!!keys.KeyS-+!!keys.KeyW,r=hypot(dx,dy);
  if(r){this.walk=null;this.follow=false;}
  const go=this.follow?this.aim:this.walk;
  if(go&&!r){
   r=dist(p,go);
   if(r<(this.follow?(this.down?144:rites[this.blade].reach*.74):6)){dx=dy=0;this.walk=null;}
   else{dx=go.x-p.x;dy=go.y-p.y;}
  }
  if(r){dx/=r;dy/=r;}
  const speed=this.root?0:(this.slash?225:331)*this.flow241.moveScale*(1+this.gear250.speed);
  const q=1-Math.exp(-h*33);
  p.vx+=(dx*speed-p.vx)*q;p.vy+=(dy*speed-p.vy)*q;
  if(this.dodge){p.x+=this.dx*1040*h;p.y+=this.dy*1040*h;}
  else {p.x+=p.vx*h;p.y+=p.vy*h;}
  p.run=min(1,hypot(p.vx,p.vy)/331);
  if(dx&&!this.slash&&!this.art&&!this.flow241.cast)p.face=dx<0?-1:1;
  p.stride=(p.stride+h*3.2*p.run)%1;
  if(!this.cue&&!this.down&&!this.lock&&!this.clash&&!this.pause){
   const angle=Math.atan2(p.y-b.y,p.x-b.x),distance=dist(b,p);
   const factor=this.id===2?.38:this.id===1?1.4:1;
   const move=distance>208?(81+13*this.stage)*factor*(this.slow?.58:1):0;
   b.x+=cos(angle)*move*h;b.y+=sin(angle)*move*h;
   if(abs(p.x-b.x)>112)b.face=p.x>b.x?1:-1;
   b.run=move;
  }else b.run=0;
  b.x=clamp(b.x,169,1271);b.y=clamp(b.y,395,640);
  p.x=clamp(p.x,76,1364);p.y=clamp(p.y,337,683);
  this.target();
 }
 hitsStep(h){
  const {p,slash:a,art:f}=this;
  if(a){
   const r=rites[a.k];
   if(a.step245&&!a.hit){
    const d=dist(p,a.aim),u=min(1,a.age/(a.duration*.32)),v=min(1,(a.age+h)/(a.duration*.32));
    const delta=min(max(0,d-r.reach+12),a.step245*((1-u)**2-(1-v)**2))/max(1,d);
    p.x=clamp(p.x+(a.aim.x-p.x)*delta,76,1364);
    p.y=clamp(p.y+(a.aim.y-p.y)*delta,337,683);
   }
   a.age+=h;
   if(!a.hit&&a.age>=a.duration*(a.k===5?.51:.32)){
    a.hit=true;
    const d=dist(a.aim,p);
    if(d<=r.reach+35){
     const critical=this.counter>0||a.chain===0||a.k===1&&Math.random()<this.flow241.meter*.022,pierce=a.k===2&&d>169;
     const back=a.k===1&&this.b.face*(this.p.x-this.b.x)<0;
     if(pierce||a.k!==2)this.flow241.gain(a.k===5?2:1);
     this.strike(r.base*(a.boost245??1)*(critical?1.46:1)*(pierce?1.32:back?1.25:1),a.aim,critical,true,pierce?1.68:a.k===5?1.35:1,this.blade,false,null,false,critical);
     if(a.k===1)this.flow241.assist(this.mark,.42);
     this.counter=0;this.api.sound?.("strike242",a.k,a.chain,critical);
    }
   }
   if(a.age>=a.duration)this.slash=null;
  }
  if(f){
   const {k,aim,flip}=f,r=rites[k];
   const u=(f.age+=h)/f.duration;
   let move;
   if(k===1)move=min(1,u*4);
   if(k===2)move=clamp((u-.31)*4,0,1);
   if(k===4)move=clamp((u-.45)*9,0,1);
   if(k===5)move=min(1,u*1.69);
   if(move!=null){
    const end=k===1?-96*cos(8*PI*u):k===5?-106:126;
    p.x=clamp(f.x+(aim.x+end*flip-f.x)*move,76,1364);
    p.y=clamp(f.y+(aim.y+18-f.y)*move,337,683);
    if(k===1||k===4)p.face=aim.x>p.x?1:-1;
   }
   while(f.hit<r.hits.length&&u>=r.hits[f.hit]){
    const big=++f.hit===r.hits.length;
    const mult=k===4&&this.counter?1.82:k===2?1+min(.35,dist(aim,f)*.0007):1;
    this.strike(r.power*mult,aim,big,true,1.45,k);this.api.sound?.("strike242",k,0,big);
    if(k===4)this.counter=0;
   }
   if(u>=1)this.art=null;
  }
 }
 companions(h){
  if((this.petTimer-=h)<=0){
   const lead=this.petTurn++%2===0;
   this.petJump=.55;this.petTimer=lead?1.52:2.15;
   const id=this.pair[lead?0:1];
   this.spray(this.b.x,this.b.y-48,11,CHROMA[id]);
   const strong=!!(this.api.s?.veil232?.evolved&(1<<id));
   this.strike((lead?69:30)*(strong?1.15:1),this.b);
   if(!lead){
    if(id===0)this.life=min(this.life+9,this.vitality);
    if(id===1)this.energy=min(100,this.energy+10);
    if(id===2)this.brave=2.65;
    if(id===3)this.shield=2;
   }
  }
  if(this.domain&&(this.rain-=h)<=0){
   this.rain=.64;this.strike(53,this.aim);this.spray(this.b.x,this.b.y-95,12,"#dbceff");
   this.life=min(this.vitality,this.life+3);
  }
 }
 duetStep(h){
  const {union:u,duet:d}=this;
  const t=(u.age+=h)/u.duration;
  while(u.hit<d.hits.length&&t>=d.hits[u.hit]){
   const big=++u.hit===d.hits.length;
   this.strike(d.power[u.hit-1],this.aim,big);
   this.sound(big?"break219":u.hit===1?"surf219":"steel219");
   if(big){
    if(this.combo===1)this.life=min(this.vitality,this.life+22);
    if(this.combo===2)this.pause=2.5;
    if(this.combo===3)this.brave=4;
    if(this.combo===4)this.shield=4;
    if(this.combo===5)this.cool=0;
   }
  }
  if(t>=1){this.union=null;this.inv=.46;this.clearCast();this.next=max(this.next,.95);}
 }
 step(h){
  if(this.ended)return;
  this.cine242.update(this.p,this.flow241.cast,h,this.api.lite||this.union);
  this.elapsed+=h;
  if(this.focus242>0&&!this.hold){
   this.focus242=max(0,this.focus242-h);
   if(tuning242.slow&&!this.api.lite){
    this.fraction242+=.42;
    if(this.fraction242<1)return;
    this.fraction242-=1;
   }
  }
  const finale=this.fade242;
  if(finale.age>0)finale.age=max(0,finale.age-h);
  this.sparkStep(finale.age>.48&&tuning242.slow&&!this.api.lite?h*.32:h);
  if(this.result!==null){
   this.flow241.ascend.fade(h);
   if(this.union){
    this.union.age+=h;
    if(this.union.age<this.union.duration)return;
    this.union=null;
   }
   if(this.final>0)this.final-=h;
   if(this.final<=0){this.ended=true;this.api.finish(this.result);}
   return;
  }
  if(this.hold>0){this.hold=max(0,this.hold-h);return;}
  this.jBuffer242=max(0,this.jBuffer242-h);
  this.t+=h;
  if(this.union){this.duetStep(h);return;}
  for(const k of delayKeys)if(this[k]>0)this[k]=max(0,this[k]-h);
  if(this.hurtTimer>0)this.hurtTimer=max(0,this.hurtTimer-h);
  for(const a of this.limbs)if(a.flash>0)a.flash=max(0,a.flash-h);
  if(this.finisher){
   this.flow241.ascend.fade(h);
   if(!this.doneHit&&this.finisher<.43){
    this.flow241.ascend.execute(this.flow241,this.b,true);
    this.doneHit=true;this.inv=.8;this.quake=.18;this.sound("break219");
    this.executions++;this.life=min(this.vitality,this.life+14);this.strike(520,this.b,true);this.energy=min(100,this.energy+17);
   }
   return;
  }
  if(!this.openTime&&!this.down&&!this.cue&&!this.lock&&this.limbs.every(a=>!a.hp)){
   // Temporary exposure ends after twelve seconds. A fresh armour layer
   // gives every phase further chances to break parts and execute.
   for(const a of this.limbs)a.hp=a.max;
   this.note("星甲重铸　·　再破金色印记");
  }
  if(this.energy>=100&&!this.flow241.weave.count&&!this.duetCD&&!this.cue&&!this.down&&!this.art&&!this.slash&&!this.dodge&&!this.lock&&!this.flow241.cast){
   this.union={age:0,hit:0,duration:this.api.lite?1.1:2.18};
   this.energy=0;this.duetCD=22;this.sound("nianFuse");return;
  }
  this.move(h);
  if(this.lock){this.flow241.ascend.fade(h);return;}
  this.aimKeys();
  this.flow241.step(h);
  if(this.flow241.ascend.still>0)this.pause=max(this.pause,.03);
  if(this.lock||this.result!==null)return;
  if(!this.wait&&!this.dodge&&!this.art&&!this.flow241.cast&&((this.keys.KeyJ||this.follow)&&!this.flow241.weave.count||this.jBuffer242))this.attack();
  this.hitsStep(h);
  if(this.result!==null||this.lock)return;
  this.companions(h);
  if(this.result!==null||this.lock||this.down||this.pause)return;
  for(const v of this.pools)if(v.age>0){
   v.age-=h;
   if(dist(this.p,v)<v.r)this.hurt(8,true);
  }
  if(this.result!==null||this.lock||this.down)return;
  if(this.cue){
   if((this.timer-=h)<=0)this.resolve();
  }else if((this.next-=h)<=0)this.windup();
 }
 draw(c){drawHunt(c,this);}
}
