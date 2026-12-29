// Sky meadow · simulation uses the same four watches and 28-day calendar as Eden.
// Production is a single pending batch. Skipping days never accrues extra batches.
import {anniversary,remember} from "./wildState230.js";
import {day21,season21,SEASONS21} from "./calendar21.js";
import {skyTime,weatherAt} from "./weather.js";
import {visitor} from "./garden221.js";
import {nickname} from "./nursery221.js";
const {min,max,floor}=Math;
const nat=(v,n=1e8,d=0)=>Number.isSafeInteger(v)&&v>=0&&v<=n?v:d;
const stamp=v=>Number.isFinite(v)&&v>=0&&v<=1e12?v:0;
export const fieldNames=["草莓","西瓜","南瓜","白萝卜"];
export const rareNames=["樱雪莓","碧浪瓜","琉璃南瓜","月霜参"];
export const herdNames=["绵绵","奶糖","跳跳"];
export const goods=[...fieldNames,"柔毛","鲜奶","甜心胡萝卜",...rareNames,"云朵果酱","鲜奶冰","暖心浓汤"];
export const recipes=[[0,1],[1,5],[2,3,6]];
export const guests=["柚灯","曦羽","沧海龙姬"];
export const birthdays=[1,12,24];
export const renovations=["蔷薇花篱","月泉鱼池","蜜苹果园"];
export const souvenirs=["初次拥抱","一起过生日","参加茶会","收获四季珍品","一起开店","沐浴后的小爪印"];
export const annualDay=day=>(day-1)%28+1;
export const birthdayText=d=>SEASONS21[floor((d-1)/7)]+((d-1)%7+1)+"日";
export const petOf=s=>s.nursery221?.pack[s.nursery221.picked];
const cherish=(s,bit)=>{const p=petOf(s);if(p)p.keeps=(p.keeps||0)|1<<bit;};
export function hamletState(raw){
 const read=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 return {inside:raw?.inside===true,seed:nat(raw?.seed,3),
  stock:read(14,i=>nat(raw?.stock?.[i],99999,!raw?.stock&&i<2?1:0)),
  crops:read(4,i=>{const o=raw?.crops?.[i];return nat(o?.id,3,-1)<0?null:
   {id:o.id,at:stamp(o.at),season:nat(o.season,3),water:o.water===true}}),
  flock:read(3,i=>{const o=raw?.flock?.[i];return {home:!i||o?.home===true,love:nat(o?.love,100),
   pet:nat(o?.pet),due:stamp(o?.due)}}),
  friends:read(3,i=>({love:nat(raw?.friends?.[i]?.love,100),date:nat(raw?.friends?.[i]?.date),
   cakes:nat(raw?.friends?.[i]?.cakes)})),
  built:nat(raw?.built,7),album:nat(raw?.album,15),sales:nat(raw?.sales),bonus:nat(raw?.bonus)};
}
const add=(a,i,n)=>{a.stock[i]=min(99999,a.stock[i]+n)};
export const readyAt=(a,c)=>c.at+(c.water?27:46)*(a.built&2?.72:1);
export const cropStage=(a,c,now)=>!c?-1:now>=readyAt(a,c)?3:min(2,max(0,floor(3*(now-c.at)/(readyAt(a,c)-c.at))));
export const rank=a=>a.sales>=18?4:a.sales>=8?3:a.sales>=3?2:1;
export const special=s=>(day21(s)-1)%3+11;
export const price=(s,id)=>(id>=11?49:id>=7?45:id>=4?16:9)+rank(s.hamlet230)*2+(s.hamlet230.built&4?4:0)+
 (id===special(s)&&s.hamlet230.bonus!==day21(s)?30:0);
export const canInvite=(s,i)=>i===0||visitor(s,i-1);
export const pulse=(s,i)=>annualDay(day21(s))===birthdays[i];
export const growLabel=(s,i)=>{
 const a=s.hamlet230,c=a.crops[i];
 return !c?"种下"+fieldNames[a.seed]:skyTime(s)>=readyAt(a,c)?"收获"+(c.water&&c.season===c.id?rareNames:fieldNames)[c.id]:
 c.water?"还需 "+Math.ceil(readyAt(a,c)-skyTime(s))+" 秒":"浇水 · 促进生长";
};
export function cultivate(s,i){
 const a=s.hamlet230,c=a.crops[i],now=skyTime(s),rain=weatherAt(s).weather;
 if(nat(i,3,-1)<0)return "";
 if(!c){
  const water=rain==="rain"||rain==="storm";
  a.crops[i]={id:a.seed,season:season21(s),water,at:now};
  return "种下了"+fieldNames[a.seed]+(water?" · 雨水已浇透":" · 再按 F 浇水");
 }
 if(now<readyAt(a,c)){
  if(c.water)return growLabel(s,i);
  c.water=true;return c.season===c.id?"应季作物开始孕育珍品！":"浇透了，叶尖泛着水光。";
 }
 const rare=c.season===c.id&&c.water;
 a.crops[i]=null;add(a,c.id,2);
 if(rare){add(a,c.id+7,1);a.album|=1<<c.id;cherish(s,3);}
 return fieldNames[c.id]+" ×2"+(rare?"　✦ "+rareNames[c.id]+" ×1":"");
}
export function herdAction(s,i,act){
 const a=s.hamlet230,o=a.flock[i],day=day21(s),now=skyTime(s);
 if(!o||nat(i,2,-1)<0)return "";
 if(!o.home){
  if(act!=="adopt"||s.coins<60)return "";
  s.coins-=60;o.home=true;return herdNames[i]+"搬进牧场啦！";
 }
 if(act==="pet"&&o.pet!==day){
  o.pet=day;o.love=min(100,o.love+12);return herdNames[i]+"轻轻蹭了蹭你的手。";
 }
 if(act==="feed"&&!o.due){
  o.due=now+(a.built&1?18:30);o.love=min(100,o.love+4);
  return herdNames[i]+"嚼起了干草。";
 }
 if(act==="take"&&o.due&&o.due<=now){
  const n=o.love>=40?2:1;add(a,4+i,n);o.due=0;return goods[4+i]+" ×"+n;
 }
 return "";
}
export function rebuild(s,i){
 const a=s.hamlet230;
 if(nat(i,2,-1)<0||a.built&1<<i||s.coins<85||a.stock[4]<1)return "";
 a.built|=1<<i;s.coins-=85;a.stock[4]--;return renovations[i]+"落成了！";
}
export function cook(s,i){
 const a=s.hamlet230,r=recipes[i];
 if(nat(i,2,-1)<0||!r||r.some(j=>!a.stock[j])||a.stock[i+11]>=99999)return "";
 for(const j of r)a.stock[j]--;
 add(a,i+11,1);return goods[i+11]+"出炉了。";
}
export function picnic(s,i,dish){
 const a=s.hamlet230,f=a.friends[i],day=day21(s);
 if(nat(i,2,-1)<0||!canInvite(s,i)||day===f.date||nat(dish,2,-1)<0||!a.stock[dish+11])return "";
 const birthday=pulse(s,i),p=petOf(s);
 a.stock[dish+11]--;f.date=day;
 const points=(i===dish?12:7)+(birthday?12:0);
 f.love=min(100,f.love+points);
 if(birthday){f.cakes++;s.isles.tokens=min(99999,s.isles.tokens+3);}
 let msg=guests[i]+"　好感 +"+points+(birthday?" · 生日回礼 云羽 ×3":"");
 if(p){
  cherish(s,2);
  const cake=anniversary(s,remember(s,p))&&p.party!==day;
  if(cake){cherish(s,1);p.party=day;msg+=" · "+nickname(p)+"也吹了蜡烛！";}
  p.love=min(100,p.love+(p.trait===1?8:5)+(cake?12:0));p.hunger=min(100,p.hunger+32);
 }
 return msg;
}
export function sell(s,i){
 const a=s.hamlet230;
 if(nat(i,13,-1)<0||!a.stock[i])return "";
 const n=price(s,i);
 a.stock[i]--;a.sales=min(1e8,a.sales+1);s.coins+=n;
 if(i===special(s))a.bonus=day21(s);
 cherish(s,4);
 return goods[i]+"售出 · 金币 +"+n;
}

// Explicit exchange, never consume assets from the valley while cooking here.
export const provisions=["berry","melon","pumpkin","turnip","wool","milk","carrot"];
export const pantryNames=["绯星莓","西瓜","南瓜","雪玉芜菁","羊毛","牛奶","胡萝卜"];
export function ship(s,i,inbound){
 if(nat(i,6,-1)<0)return "";
 const basket=s.hamlet230.stock,pantry=s.cottage.pantry,key=provisions[i],n=pantry[key]||0;
 if(inbound){
  if(!n||basket[i]>=99999)return "";
  pantry[key]=n-1;basket[i]++;return "云麦牧场收到 "+goods[i]+" ×1";
 }
 if(!basket[i]||n>=999)return "";
 pantry[key]=n+1;basket[i]--;return "家乡食材罐收到 "+pantryNames[i]+" ×1";
}
