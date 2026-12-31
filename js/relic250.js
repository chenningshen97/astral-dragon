// 万象神兵 · An optional overlay on the original inventory. One canonical
// item per numeric id. Builds contain references only, never rolled copies.
import {RARITIES} from "./gear.js";
import {WEAPONS} from "./arsenal.js";

export const relicCap250=80;
export const stones250=["赤曜","苍穹","翠华"];
export const slots250=["武器","头饰","衣装","护手","鞋子","项链","戒指","龙魂核心","翅膀","神兽饰品"];
export const sets250=["万剑星河","绯月修罗","九霄雷神","元素贤者","无念剑圣","不灭战神"];
export const styles250=["星梭","绯蝶","惊雷","灵咏","寒月","镇岳"];
export const resonance250=["飞剑","命中吸血","落雷","禁咒","拔刀","减伤"];
export const quality250=RARITIES;
const names=["","冠冕","战衣","腕甲","步履","流苏","戒","心","羽","铃"];
const titles=["天衡星剑","绯月双生","鸣霄长枪","四季之杖","月隐太刀","烬岩巨剑"];
export const relicName250=i=>i.slot?styles250[i.form]+" · "+names[i.slot]:titles[i.form];
// All percentage attributes are stored as integer basis points.
export const traits250=["攻击","生命","暴击率","暴击伤害","技法威力","移速","武技冷却","治疗效果"];
const attrs=["atk","hp","crit","critical","skill","speed","cool","heal"];
const strength=[100,155,42,116,100,42,39,112];
const mains=[0,1,1,3,5,4,2,0,6,7];
const gems=[0,4,1];
const safe=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<=n?v:0;
const idx=(v,len)=>Number.isInteger(v)&&v>=0&&v<len;
const pick=(rng,n)=>Math.min(n-1,Math.floor(rng()*n));
const affixCount=q=>RARITIES[q].affixes;
const empty=()=>Array(10).fill(0);
const capId=99999999;
const gifts=[1,1,1];

export const traitText250=(t,n)=>traits250[t]+" "+(!n?"":t===6?"−":"+")+Number((n/100).toFixed(2))+"%";
export const main250=i=>mains[i.slot];
export const primary250=i=>Math.round(strength[main250(i)]*(1+i.rank*.38+i.up*.15));
export const gem250=g=>traitText250(gems[g],[90,125,155][g]);
export const line250=(i,k)=>Math.round(strength[i.lines[k].t]*(.18+i.rank*.05)*i.lines[k].roll/100);
export const extra250=[
 "剑雨 · 技法伤害 +8%","绯刃 · 每接增伤 1%，上限 10%","雷震 · 暴击伤害 +12%",
 "星相 · 技法伤害 +10%","镜芒 · 暴击伤害 +15%","绝峰 · 敌方生命低于 40% 时伤害 +18%"
];
export function resonanceText250(w,count){
 if(count===2)return WEAPONS[w].name+"伤害 +6%";
 const special=w===1?"命中吸血 "+(count===4?"2.5%":"4%"):
   w===5?"承伤 −"+(count===4?12:20)+"%":resonance250[w]+"伤害 +"+(count===4?20:35)+"%";
 return count===4?special:special+"，另增伤 12%";
}

// Pull from a finite deck without replacement. A locked line never changes
// under a reroll. Refinement only appends affixes, retaining locked rolls.
function roll(i,rng,reroll=false){
 const lines=i.lines,locked=new Set(lines.filter(l=>!reroll||l.lock).map(l=>l.t));
 const options=attrs.map((_,k)=>k).filter(k=>!locked.has(k));
 for(let k=0;k<affixCount(i.rank);k++){
  if(lines[k]&&(!reroll||lines[k].lock))continue;
  const pos=pick(rng,options.length),t=options.splice(pos,1)[0];
  const val=72+pick(rng,56);
  lines[k]={t,roll:lines[k]?.t===t&&lines[k]?.roll===val?(val===127?72:val+1):val,lock:false};
 }
}
function add(r,w,slot,rank,rng){
 let id=r.serial;
 while(r.bag.some(i=>i.id===id))id=id===capId?1:id+1;
 r.serial=id===capId?1:id+1;
 const i={id,form:w,slot,rank,up:0,stone:-1,locked:false,lines:[]};
 roll(i,rng);
 r.bag.push(i);
 return i;
}
function cleanLines(raw,rank){
 const lines=[],seen=new Set();
 for(let k=0;k<affixCount(rank);k++){
  const a=raw?.[k];
  let t=idx(a?.t,attrs.length)?a.t:0;
  while(seen.has(t))t=(t+1)%attrs.length;
  seen.add(t);lines.push({t,roll:Math.max(72,safe(a?.roll,127)),lock:a?.lock===true});
 }
 if(lines.every(a=>a.lock))lines[lines.length-1].lock=false;
 return lines;
}

export function relicState250(raw,w=0){
 const r={bag:[],worn:empty(),builds:[null,null,null],serial:1,dust:32,flame:0,
  stones:gifts.slice(),miss:0,pity:0,boss:0};
 if(!Array.isArray(raw?.bag)){
  const form=idx(w,6)?w:0;
  add(r,form,0,2,()=>.54);
  add(r,form,1,2,()=>.29);
  return r;
 }
 r.serial=safe(raw.serial,capId)||1;
 r.dust=safe(raw.dust,9999999);r.flame=safe(raw.flame,999999);
 r.stones=gifts.map((_,k)=>safe(raw.stones?.[k],999999));
 r.miss=safe(raw.miss,6);r.pity=safe(raw.pity,11);r.boss=safe(raw.boss,7);
 const map=new Map();
 for(const a of raw.bag.slice(0,relicCap250)){
  if(!a||!safe(a.id,capId)||map.has(a.id)||!idx(a.form,6)||!idx(a.slot,10)||!idx(a.rank,7))continue;
  const i={id:a.id,form:a.form,slot:a.slot,rank:a.rank,up:safe(a.up,10),
   stone:idx(a.stone,3)?a.stone:-1,locked:a.locked===true,lines:cleanLines(a.lines,a.rank)};
  r.bag.push(i);map.set(i.id,i);
 }
 const ids=a=>empty().map((_,k)=>map.get(a?.[k])?.slot===k?a[k]:0);
 r.worn=ids(raw.worn);
 r.builds=r.builds.map((_,k)=>Array.isArray(raw.builds?.[k])?ids(raw.builds[k]):null);
 return r;
}

// This cache is never serialized. Updates to equipment and affix rolls
// invalidate it, but collecting loot never requires rebuilding combat stats.
const totals=new WeakMap();
function perks(n,w){
 return {
  leech:w===1?(n>=6?.04:n>=4?.025:0):0,
  ward:w===5?(n>=6?.2:n>=4?.12:0):0,
  extra:w===1||w===5?0:n>=6?.35:n>=4?.2:0
 };
}
function compile(r){
 const sum=Array(8).fill(0),counts=Array(6).fill(0);
 for(const id of r.worn){
  if(!id)continue;
  const i=r.bag.find(v=>v.id===id);
  if(!i)continue;
  counts[i.form]++;
  sum[main250(i)]+=primary250(i);
  for(let k=0;k<i.lines.length;k++)sum[i.lines[k].t]+=line250(i,k);
  if(i.stone>=0)sum[gems[i.stone]]+=[90,125,155][i.stone];
 }
 const b={counts,perks:counts.map(perks),special:r.bag.find(i=>i.id===r.worn[0]&&i.rank>=4)?.form??-1};
 for(let k=0;k<sum.length;k++)b[attrs[k]]=sum[k]/10000;
 return b;
}
const blank=compile({worn:[],bag:[]});
export function relicStats250(s){
 const r=s?.relic250;
 if(!r?.worn||!r?.bag)return blank;
 const cached=totals.get(r);
 if(cached)return cached;
 const b=compile(r);
 totals.set(r,b);return b;
}
export function relicPerks250(s,w){
 return relicStats250(s).perks[w]||blank.perks[0];
}
export function relicFactor250(s,w,crit,art,low,chain=0){
 if(!idx(w,6))return 1;
 const b=relicStats250(s),n=b.counts[w];
 let bonus=n>=6?.18:n>=2?.06:0;
 if(w===b.special){
  if(w===0&&art)bonus+=.08;
  if(w===1)bonus+=.01*Math.min(10,Math.max(0,chain));
  if(w===2&&crit)bonus+=.12;
  if(w===3&&art)bonus+=.10;
  if(w===4&&crit)bonus+=.15;
  if(w===5&&low)bonus+=.18;
 }
 return 1+bonus;
}

const salvaged=[2,4,6,10,16,28,49];
function refund(r,n){r.dust=Math.min(9999999,r.dust+n);}
function material(r,k,count){r.stones[k]=Math.min(999999,r.stones[k]+count);}
export function relicDrop250(s,w,boss=false,elite=false,rng=Math.random){
 const r=s.relic250??=relicState250(null,w);
 if(!boss&&r.miss<6&&rng()>=(elite?.65:.16)){r.miss++;return "";}
 r.miss=0;
 const draw=rng();
 let rank=draw<.004?6:draw<.021?5:draw<.081?4:draw<.19?3:draw<.41?2:draw<.68?1:0;
 if(elite)rank=Math.max(2,rank);
 if(boss){
  rank=Math.max(rank,draw<.08?6:draw<.26?5:draw<.60?4:3);
  r.flame=Math.min(999999,r.flame+1);
  material(r,pick(rng,3),1);
  if(r.boss===7)rank=6;
 }
 if(r.pity===11)rank=Math.max(rank,4);
 // Overflow can never displace a relic or spend a guaranteed draw.
 if(r.bag.length>=relicCap250){
  refund(r,salvaged[rank]);
  return "神兵匣已满 · 新掉落折为 "+salvaged[rank]+" 星砂"+(boss?" · 星焰 +1":"");
 }
 if(boss)r.boss=rank===6?0:r.boss+1;
 r.pity=rank>=4?0:r.pity+1;
 const form=idx(w,6)&&rng()<.66?w:pick(rng,6);
 const i=add(r,form,pick(rng,10),rank,rng);
 return RARITIES[rank].name+" · "+relicName250(i)+(boss?"　星焰 +1":"");
}

export const recipes250=[
 {rank:2,dust:14,flame:0},{rank:4,dust:29,flame:2},{rank:6,dust:70,flame:6}
];
export const hammer250=i=>2+i.up;
export const refine250=i=>({dust:(i.rank+1)*4,flame:i.rank<3?0:i.rank-2});
export const wash250=i=>3+3*i.lines.filter(l=>l.lock).length;
export const salvage250=i=>salvaged[i.rank]+i.up;
export function protected250(r,i){
 return i.locked?"已锁定":r.worn.includes(i.id)?"正在穿戴":
  r.builds.some(a=>a?.includes(i.id))?"已存入配装":"";
}
// Keep at least one of each set/slot pair, even if the highest quality
// example is itself common. Exclude investments and references from bulk work.
export function spares250(r){
 const chosen=new Map();
 for(const i of r.bag){
  const key=i.form*10+i.slot,best=chosen.get(key);
  if(!best||i.rank>best.rank)chosen.set(key,i);
 }
 return r.bag.filter(i=>i.rank<2&&!i.up&&i.stone<0&&!protected250(r,i)
  &&!i.lines.some(l=>l.lock)&&chosen.get(i.form*10+i.slot)!==i);
}
export function craft250(s,w,slot,recipe,rng=Math.random){
 const r=s.relic250;
 if(!idx(w,6)||!idx(slot,10)||!idx(recipe,3))return null;
 const p=recipes250[recipe];
 if(r.bag.length>=relicCap250||r.dust<p.dust||r.flame<p.flame)return null;
 r.dust-=p.dust;r.flame-=p.flame;
 return add(r,w,slot,p.rank,rng);
}
export function build250(s,k,mode){
 if(!idx(k,3))return false;
 const r=s.relic250;
 if(mode==="save"&&r.worn.some(Boolean))r.builds[k]=r.worn.slice();
 else if(mode==="equip"&&r.builds[k])r.worn=r.builds[k].slice();
 else if(mode==="clear"&&r.builds[k])r.builds[k]=null;
 else return false;
 totals.delete(r);
 return true;
}
export function alter250(s,id,op,k,rng=Math.random){
 const r=s.relic250,i=r.bag.find(a=>a.id===id);
 if(!i)return false;
 let cost;
 switch(op){
  case "equip":r.worn[i.slot]=i.id;break;
  case "off":
   if(r.worn[i.slot]!==i.id)return false;
   r.worn[i.slot]=0;break;
  case "lock":i.locked=!i.locked;break;
  case "up":
   cost=hammer250(i);
   if(i.up>=10||cost>r.dust)return false;
   r.dust-=cost;i.up++;break;
  case "refine":
   cost=refine250(i);
   if(i.rank>=6||cost.dust>r.dust||cost.flame>r.flame)return false;
   r.dust-=cost.dust;r.flame-=cost.flame;
   i.rank++;roll(i,rng);break;
  case "pin":
   if(!idx(k,i.lines.length))return false;
   if(!i.lines[k].lock&&i.lines.filter(l=>!l.lock).length<=1)return false;
   i.lines[k].lock=!i.lines[k].lock;break;
  case "wash":
   cost=wash250(i);
   if(cost>r.dust)return false;
   r.dust-=cost;roll(i,rng,true);break;
  case "gem":
   if(k===i.stone||k!==-1&&(!idx(k,3)||r.stones[k]<1))return false;
   if(k>=0)r.stones[k]--;
   if(i.stone>=0)material(r,i.stone,1);
   i.stone=k;break;
  case "salvage":
   if(protected250(r,i))return false;
   if(i.stone>=0)material(r,i.stone,1);
   refund(r,salvage250(i));r.bag.splice(r.bag.indexOf(i),1);break;
  default:return false;
 }
 totals.delete(r);
 return true;
}
