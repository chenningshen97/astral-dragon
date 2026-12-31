import {paceCloud,cloudProc} from "./cloudCompanion217.js";
// Atelier 2.1
import {hudScale,hudMode} from "./desktop217.js";
import {fittingSlots} from "./couture21.js";
import {stats} from "./story.js";

// Saveable data for the Cloud Isles. Paths, interiors and replay tapes are transient.
import {sagaState,sagaSites,sagaGoal} from "./saga2.js";
import {CITIES} from "./saga2Story.js";
import {battleState} from "./duel2.js";
import {weatherAt} from "./weather.js";

export const SKY_NAMES=CITIES;
export const PETS=["灵狐","冰龙","月兔","星猫","花鹿","云鲸"];
export const traits=["爱捡遗落的星矿","冰息使敌人慢下来","休息时为露弥疗伤","巡游会发现零钱","采集时常带回双份","飞行体力恢复更快"];
export const suits=["月白龙姬","樱雪巫女","夜幕星皇","碧海人鱼","云锦天女","冰雪女王","森林精灵","赤焰龙姬","铃谷学院","星夜睡衣","龙宫公主","永恒星神"];
export const tones=["#ffdda2","#ff7a95","#9552ee","#75f5ed","#ffd5ec","#a4ddff","#99ec6c","#ff602b","#8196f4","#c790ff","#f89c49","#e4bbff"];
export const landmarks=["日晷铜轮","御守穗","鲸骨珊瑚","不化雪","心木果","残钟页"];
export const shops=["云灯酒馆","药草商店","鸣火锻坊","月窗民居"];
export const crossings=["穿云环","踏樱径","横渡潮汐","攀越冰壁","树冠滑翔","逆风跃迁"];
export const events=["星陨","兽潮","宝藏商队"];
export const phases=["幼年期","成长期","成熟期","圣兽期","神兽期"];
export const stage2=s=>!s.nian.wins?0:s.nian.bond<30?0:s.nian.bond<90?1:s.sky.care<6?2:s.sky.care<18?3:4;
const count=(v,max=1e9,def=0)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:def;
const array=(raw,n,max)=>Array.from({length:n},(_,i)=>count(raw?.[i],max));
export function skyState(raw){
 const a=raw||{},pet=count(a.pet,5,-1),tame=array(a.tame,6,100);
 const pins=Array.from({length:13},(_,i)=>{
  const p=a.pins?.[i];
  if(i>=7&&p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&((p.x-768)/660)**2+((p.y-546)/352)**2<=1)return {x:p.x,y:p.y};
  return null;
 });
 return {saga:sagaState(a.saga),battle:battleState(a.battle),visited:count(a.visited,63),pins,
  find:array(a.find,6,31),goods:array(a.goods,6),harvest:array(a.harvest,6),tame,pet:pet>=0&&tame[pet]>=3?pet:-1,
  suit:count(a.suit,19,-1),ornament:count(a.ornament,12),cape:count(a.cape,13),fittings:fittingSlots(a.fittings),
  care:count(a.care),cared:count(a.cared),met:array(a.met,6),ev:array(a.ev,3),eventAt:array(a.eventAt,6),
  jobs:array(a.jobs,3),contract:count(a.contract,2,-1),destination:count(a.destination,5),kills:count(a.kills),
  awards:array(a.awards,150,1),title:count(a.title,149,-1),visits:array(a.visits,4),catch:count(a.catch),hud:hudMode(a.hud),hudScale:hudScale(a.hudScale),keymap:cleanMap(a.keymap),
  journal:count(a.journal),spins:count(a.spins),cash:count(a.cash),drills:count(a.drills),rescue:count(a.rescue)};
}
export const controls={Equal:"抱灵兽",Minus:"备用键",F8:"灵兽庭",Backquote:"备用键",BracketLeft:"太刀",BracketRight:"巨剑",KeyW:"向上",KeyS:"向下",KeyA:"向左",KeyD:"向右",KeyJ:"普攻",Space:"闪避",KeyK:"武技 / 必杀",KeyL:"专属终式",KeyR:"武学谱",KeyY:"星穹斩",KeyU:"专属一式",KeyI:"专属二式",KeyO:"专属三式",KeyH:"药水",KeyV:"飞行",KeyG:"备用键",KeyX:"备用键",KeyN:"备用键",Digit0:"时之回响",Digit1:"抱抱",Digit2:"骑乘",Digit3:"铃火同心",Digit4:"星剑",Digit5:"双刀",Digit6:"长枪",Digit7:"法杖",Digit8:"追逐",Digit9:"绣球",KeyF:"互动",KeyQ:"寻路",KeyP:"回家",KeyM:"地图",KeyC:"养成",KeyE:"装备",KeyB:"行囊",KeyT:"试剑",KeyZ:"拍照",Tab:"云上手记",F2:"夜航",F3:"年集",F4:"小年兽"};
export const displayKey=k=>k==="Equal"?"=":k==="Minus"?"−":k==="Backquote"?"`":k==="BracketLeft"?"[":k==="BracketRight"?"]":k==="Space"?"空格":k.replace(/^(Key|Digit)/,"");
function cleanMap(obj){
 const out={};
 for(const k of Object.keys(controls))if(Object.hasOwn(controls,obj?.[k])&&obj[k]!==k)out[k]=obj[k];
 // Only accept permutations, so a corrupt save cannot strand an action.
 return new Set(Object.keys(controls).map(k=>out[k]||k)).size===Object.keys(controls).length?out:{};
}
export function swapKeys(a,action,key){
 if(!Object.hasOwn(controls,action)||!Object.hasOwn(controls,key))return false;
 const old=Object.keys(controls).find(k=>(a.keymap[k]||k)===action);
 a.keymap={...a.keymap};a.keymap[old]=a.keymap[key]||key;a.keymap[key]=action;
 a.keymap=cleanMap(a.keymap);return true;
}
export function explored(s,z){let n=0,b=s.sky.find[z-7];for(;b;b>>=1)n+=b&1;return n;}
export const watch=s=>1+Math.floor(s.clock/60);
export const worldEvent=s=>(watch(s)+s.zone)%3;
export const eventStamp=s=>watch(s)*10+s.zone-7;
export const fates=["黎明","白昼","黄昏","夜晚","雨雾","晴夜"];
export function secretReady(s){
 const at=weatherAt(s),i=s.zone-7;
 return i<4?at.phaseName===fates[i]:i===4?["mist","rain","storm"].includes(at.weather):at.night&&at.weather==="clear";
}
export function skyPlaces(s){
 const v=s.sky,i=s.zone-7,list=sagaSites(s).map(o=>({...o,sprite:-13,size:o.friend!=null?98:o.id.startsWith("after")?98:o.kind==="side"&&o.id.startsWith("tale")?88:o.boss!=null?104:72}));
 const add=(sky,label,x,y,size=66,sub=-1)=>list.push({sky,label,x,y,size,sub,id:sky==="home"?"road-home":"cloud-"+sky+sub,sprite:-13});
 add("home","回铃谷",666,844,76);
 add("port","乘云舟",1270,559,108);
 add("cross",crossings[i],257,547,105);
 if(s.zone===7){
  shops.forEach((s,n)=>add("shop",s,[394,629,905,1155][n],[295,244,244,295][n],142,n));
 }else{
  add("shop",shops[i%4],710,249,119,i%4);
  if(s.zone===9)add("fish","拾潮垂钓",968,278,52);
 }
 if(!(v.find[i]&1))add("chest","遗珍",542,806,49);
 if(v.harvest[i]!==watch(s))add("gather",landmarks[i],1204,410,52);
 if(!(v.find[i]&4))add("secret",secretReady(s)?"密藏":fates[i]+"开启",312,404,56);
 if(v.pet!==i)add("tame",PETS[i],1174,732,83,i);
 if(v.eventAt[i]!==eventStamp(s))add("event",events[worldEvent(s)],300,733,64);
 if(v.contract===1&&v.destination===i)add("escort","护送终点",962,790,54);
 return list;
}
export function skyGoal(g){
 const goal=sagaGoal(g.s);
 if(!goal)return null;
 return g.objects.find(o=>goal.zone===g.s.zone?o.saga===goal.id:o.sky==="port")||null;
}
export function startCross(g){
 if(g.traverse2||g.room2||g.duel||g.s.zone<7||g.inCombat()||g.p.mounted||g.p.flying)return false;
 g.stop();g.traverse2={x:0,vx:0,grip:1,clock:0,progress:0,age:0,collected:0,boost:0,at:0,shine:0};return true;
}
export const gateLane=[-.56,.54,-.24];
// Drift is a function of the same clock used to render the next gate.
export function laneAt(zone,r,j){
 const x=gateLane[j];
 switch(zone){
  case 8:return -x+.16*Math.sin(1.8*r.age+j);
  case 9:return x*.8+.21*Math.sin(1.6*r.age+j*1.3);
  case 10:return x*.71;
  case 11:return -x+.18*Math.sin(r.age*1.35+j*1.5);
  case 12:return x+.24*Math.sin(r.age*2+j*2);
  default:return x;
 }
}
export function tickSky(g,dt,input){
 const a=g.s.sky,p=g.p,r=g.traverse2;
 if(!a)return false;
 if(r){
  r.age+=dt;
  const z=g.s.zone,sea=z===9,climb=z===10,dive=r.boost>0;
  const gust=sea?.34*Math.sin(1.95*r.age):z===12?.43*Math.cos(2.45*r.age):0;
  const goal=(input.x||0)*(climb?1.2:1.65)+gust;
  r.vx+=(goal-r.vx)*(1-Math.exp(-dt*(sea?7:climb?23:16)));
  r.x=Math.max(-1,Math.min(1,r.x+r.vx*dt));
  const forward=-(input.y||0);
  const rate=climb?(r.grip>0?.132*forward:-.024):sea?.145*forward:.154*forward;
  // Let go to restore grip, or catch an illuminated handhold.
  r.grip=Math.min(1,Math.max(0,r.grip+dt*(climb&&forward>0?-.275:.72)));
  r.progress=Math.max(0,r.progress+(rate+(dive?(climb?.12:.25):0))*dt);
  r.clock+=dt*(dive?1.7:forward||r.vx?1:.14);
  r.boost=Math.max(0,r.boost-dt);
  r.shine=Math.max(0,r.shine-dt);
  while(r.at<3&&r.progress>=(r.at+1)/4){
   if(Math.abs(r.x-laneAt(z,r,r.at))<.35){
    r.collected++;r.shine=.35;r.grip=1;
    g.emit("fx","bellCall",p);
   }
   r.at++;
  }
  if(r.progress>=1||r.age>28){
   g.traverse2=null;
   if(r.progress>=1&&r.collected>=2){
    const i=g.s.zone-7;
    if(!(a.find[i]&8)){a.find[i]|=8;g.reward(75,100);}
    a.drills++;p.x=1120;p.y=575;g.save();g.note("穿越成功 · "+r.collected+" 枚风印");
   }else g.note("未能穿过两道风印，再试一次吧");
  }
  return true;
 }
 if(g.arena||g.nian||g.ko)return false;
 const crew=g.visit2??={x:p.x,y:p.y,u:p.x,v:p.y,time:0,pose:0,petTime:0,quiet:0};
 const pace=1-Math.exp(-dt*6);
 crew.x+=(p.x-(p.face||1)*91-crew.x)*pace;crew.y+=(p.y-47-crew.y)*pace;
 paceCloud(crew,p,a.pet,dt);
 crew.time+=dt;crew.petTime+=dt;
 crew.quiet=p.run||p.attack||p.dash||g.duel||p.flying||p.mounted?0:crew.quiet+dt;
 if(crew.pose>0)crew.pose=p.run||p.attack||p.dash||g.duel?0:Math.max(0,crew.pose-dt);
 if(a.pet===5&&p.flying){
  if(!crew.cloudFlying)cloudProc(g);
  p.flyStamina=Math.min(100,p.flyStamina+dt*1.5);
 }
 crew.cloudFlying=a.pet===5&&!!p.flying;
 if(crew.petTime>10){
  crew.petTime=0;
  if(a.pet===2&&g.s.hp>0){
   const old=g.s.hp;
   g.s.hp=Math.min(g.s.hp+4,stats(g.s).max);
   if(g.s.hp>old)cloudProc(g,false,g.s.hp-old);
  }
  if(a.pet===1)for(const m of g.mobs)if(m.hp>0&&Math.hypot(m.x-p.x,m.y-p.y)<170){
   m.slow=1.6;cloudProc(g);
  }
  if(p.run&&a.pet===0){g.s.ore++;cloudProc(g);}
  if(p.run&&a.pet===3){g.s.coins+=5;cloudProc(g);}
  if(stage2(g.s)>=3&&g.s.nian.follow&&g.s.hp<stats(g.s).max*.26&&!p.inv){p.inv=stage2(g.s)===4?2:1.2;g.note("守护 · 小年兽替你挡住了攻击");a.rescue++;}
 }
 return false;
}
