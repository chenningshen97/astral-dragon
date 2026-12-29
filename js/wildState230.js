// Companion memories use the nursery's permanent serial, never its movable
// pack index. Only completed actions are durable. Re-entry never spawns a
// half-finished enemy or repeats an egg, a chest or a relationship reward.
import {day21,hour21,wait21} from "./calendar21.js";
import {stage,grantEgg,cares} from "./nursery221.js";
export const lands230=["月下妖精村","深海龙宫","失落天空城","冰封古龙墓"];
export const backs230=["vale230","abyss230","tempest230","tomb230"];
export const rooms230=["旅灯小屋","龙宫潮穴","云上圣庭","月痕冰窟"];
export const requirements=["满月夜 · 跟随引路萤","玄武 · 潜入潮汐裂隙","成年青龙 · 骑乘穿过雷暴","成长及以上月冰龙 · 冻结湖面"];
export const skills230=["腾云雷击","追踪扑杀","焚羽复生","潮盾反震","月冰龙息"];
export const affinities=["雨后的小水洼","晒过太阳的毛毯","发亮的红果子","圆圆的螺壳","初雪落下的声音"];
export const kind230=p=>p?.frost?4:p?.id;
const nat=(v,max,def=0)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:def;
const list4=(a,n,def=0)=>Array.from({length:4},(_,i)=>nat(a?.[i],n,def));
const MAX=1e9;
export function wildState(a){
 const records=[];
 if(Array.isArray(a?.records))for(const r of a.records.slice(-64)){
  if(!r||!nat(r.id,MAX)||records.some(v=>v.id===r.id))continue;
  records.push({id:r.id,born:nat(r.born,MAX),met:nat(r.met,MAX),places:nat(r.places,15),
   bonds:nat(r.bonds,15),wins:nat(r.wins,15),help:nat(r.help,MAX),birthday:nat(r.birthday,MAX)});
 }
 const solved=nat(a?.solved,15),seen=nat(a?.seen,15)|solved;
 const marks=list4(a?.marks,3);
 for(let i=0;i<4;i++)if(solved&1<<i)marks[i]=3;
 return {inside:a?.inside===true,site:nat(a?.site,3,-1),seen,solved,chest:nat(a?.chest,15),
  spared:nat(a?.spared,15)&solved,marks,days:list4(a?.days,MAX),
  events:list4(a?.events,2),done:list4(a?.done,MAX),hearts:list4(a?.hearts,100),
  serial:nat(a?.serial,MAX),home:nat(a?.home,MAX),records};
}
export function remember(s,p,birth=false){
 if(!p)return;
 const w=s.wild230??=wildState();
 let r=w.records.find(m=>m.id===p.serial);
 if(!r){
  const d=day21(s);
  r={id:p.serial,met:d,born:birth?d:0,places:0,bonds:0,wins:0,help:0,birthday:0};
  w.records.push(r);
  if(w.records.length>64)w.records.splice(w.records.findIndex(m=>!s.nursery221.pack.some(q=>q.serial===m.id)),1);
 }
 return r;
}
export const anniversary=(s,r)=>day21(s)>r.met&&(day21(s)-(r.born||r.met))%28===0;
export function memoryLine(s,p){
 const m=remember(s,p),day=m.born||m.met;
 return (m.born?"生日":"相伴纪念")+" · 第 "+day+" 天　"+(anniversary(s,m)?"今天过节！":"喜欢"+affinities[kind230(p)]+"和"+cares[p.mood]);
}
export const moon=s=>(day21(s)-1)%4===0&&(hour21(s)>=19||hour21(s)<6);
export function moonCamp(s){
 if(moon(s))return;
 wait21(s,20);
 s.cottage.offset+=((5-day21(s)%4)%4)*240;
}
export function pass230(s,i,p){
 if(i===0)return !!(s.wild230.seen&1)||moon(s);
 if(i===1)return kind230(p)===3;
 if(i===2)return kind230(p)===0&&p.stage>=2;
 if(i===3)return kind230(p)===4&&p.stage>=1;
 return false;
}
export function train230(s,p,xp,love){
 if(!p)return;
 const before=p.stage;
 p.xp=Math.min(142,p.xp+xp);p.stage=stage(p.xp);p.love=Math.min(100,p.love+love);
 if(before<2&&p.stage>=2)s.nursery221.raised++;
}
export function travel230(s,i,p,rng=Math.random){
 if(!pass230(s,i,p))return false;
 const w=s.wild230,m=remember(s,p),d=day21(s);
 w.site=i;w.seen|=1<<i;
 if(m&&!(m.places&1<<i)){m.places|=1<<i;train230(s,p,4,3);}
 if(w.days[i]!==d){w.days[i]=d;w.events[i]=Math.min(2,Math.floor(rng()*3));}
 return true;
}
export function event230(s,i,p){
 const w=s.wild230,d=w.days[i];
 if(!lands230[i]||w.site!==i||!d||w.done[i]===d)return "";
 let msg;
 if(w.events[i]===0){
  if(s.coins<65)return "需要 65 金币，今天我把货给你留着。";
  s.coins-=65;s.ore+=10;msg="行商收下 65 金币，递来星矿 ×10";
 }else if(w.events[i]===1){
  if(p)remember(s,p).help++;
  s.isles.tokens=Math.min(99999,s.isles.tokens+3);
  msg="替迷路的幼崽解开藤蔓 · 云羽 +3";
 }else{
  s.coins+=100;msg="和旅伴烤了甜薯，碳灰里藏着 100 金币";
 }
 w.done[i]=d;train230(s,p,8,4);
 w.hearts[i]=Math.min(100,w.hearts[i]+1);return msg;
}
export function treasure230(s,i,p){
 const w=s.wild230;
 if(!lands230[i]||w.site!==i||w.chest&1<<i)return "";
 w.chest|=1<<i;s.ore+=20;s.coins+=180;train230(s,p,9,4);
 return "秘匣里藏着 180 金币与 20 星矿";
}
export function finish230(s,i,p,spare){
 const w=s.wild230;
 if(!lands230[i]||w.site!==i||w.marks[i]!==3||w.solved&1<<i)return "";
 const m=remember(s,p);if(m){m.bonds|=1<<i;if(!spare)m.wins|=1<<i;}
 w.solved|=1<<i;if(spare)w.spared|=1<<i;
 w.hearts[i]=Math.min(100,w.hearts[i]+(spare?3:1));
 s.coins+=260;train230(s,p,22,10);
 const bonus=spare?"云羽 +4":"星矿 +25";
 if(spare)s.isles.tokens=Math.min(99999,s.isles.tokens+4);else s.ore+=25;
 return "金币 +260　"+bonus+"　"+grantEgg(s,[3,0,2,1][i],i===3?3:2);
}
// Different actions have separate timing and range. A phoenix can rescue
// the player only once per attempt. A turtle can reflect a telegraphed hit.
export function duel230(i){
 return {hp:3,enemy:7+i*2,max:7+i*2,clock:1.8,cd:0,guard:0,reborn:false,
  air:0,freeze:0,crack:0,hit:0,blink:0,x:0,y:0};
}
export function command230(d,id,range){
 if(!d||d.cd>0||d.enemy<=0||!d.hp)return "";
 if(range>([635,355,450,700,495][id]??250))return "再靠近些";
 d.cd=id===3?1.24:.87;
 let power=1,msg="铃光";
 switch(id){
  case 0:power=d.air>0?4:2;msg=d.air>0?"空中追雷":"雷霆挑空";d.air=1.43;break;
  case 1:power=d.crack>0?4:2;d.crack=1.9;msg="破甲扑击";break;
  case 2:power=3;msg="焚羽";break;
  case 3:d.guard=1.09;msg="潮盾";break;
  case 4:d.freeze=.48;power=2;msg="霜冻";break;
 }
 d.enemy=Math.max(0,d.enemy-power);d.hit=.26;
 return msg+"　−"+power;
}
export function pulse230(d,id,range){
 if(d.enemy<=0||!d.hp||range>137)return "";
 if(d.guard>0){d.enemy=Math.max(0,d.enemy-4);d.hit=.31;return "潮盾反震　−4";}
 if(id===1&&d.hit>.04){d.enemy=Math.max(0,d.enemy-3);return "白虎反击　−3";}
 d.blink=.42;
 if(!--d.hp&&id===2&&!d.reborn){d.hp=2;d.reborn=true;return "浴火重生";}
 return d.hp?"闪开地面的花纹":"回篝火边再想想办法吧";
}
