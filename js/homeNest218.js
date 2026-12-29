// Refuge state is stored inside the cottage. Visits, current paths, drag
// previews and play animations are ephemeral and can never be restored twice.
import {earn,FOUR} from "./spirits217.js";
import {day21,hour21} from "./calendar21.js";
const integer=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:0;
export const stations218=[[214,282],[254,465],[661,282],[642,465]];
export const bedNames=["草地","蒲草窝","月绒软榻","流萤星帐"];
export const bedCosts=[24,54,96];
export function nestSpace(beds,id,x,y){
  if(!Number.isInteger(id)||!beds[id]||!Number.isInteger(x)||!Number.isInteger(y)||
     x<116||x>789||y<236||y>502)return false;
  if(Math.abs(x-450)<98&&(y<285||y>417))return false;
  for(let i=0;i<beds.length;i++){
    if(i===id)continue;
    const b=beds[i];
    // Unbuilt sites reserve a footprint too, so buying a nest is always safe.
    if(Math.hypot((b.x-x)/120,(b.y-y)/96)<1)return false;
  }
  return true;
}
export const dishes218=[
  {id:"steam",name:"薄荷蒸鱼",crop:"mint",fish:1,bonus:12,flavour:"一尾青鳞卷着薄荷，露水的凉意留在须尖。"},
  {id:"fin",name:"金麦鳞酥",crop:"wheat",fish:1,bonus:12,flavour:"一口咬下，连毛茸茸的耳尖都抖了抖。"},
  {id:"souffle",name:"绯莓鱼丸",crop:"berry",fish:1,bonus:12,flavour:"盘边那点果酱也舔干净了，像颗红宝石。"},
  {id:"broth",name:"南瓜双鲜羹",crop:"pumpkin",fish:2,bonus:23,flavour:"壳上的小蛇也探出头，悄悄尝了一口。"},
];
export function refuge218(raw){
  const beds=stations218.map(([x,y],i)=>({x,y,level:integer(raw?.beds?.[i]?.level,3),turn:integer(raw?.beds?.[i]?.turn,3)}));
  // Validate the complete arrangement rather than each nest against its
  // default neighbours. Swapping two nests must survive a reload.
  const placed=beds.map((b,i)=>({...b,x:raw?.beds?.[i]?.x,y:raw?.beds?.[i]?.y}));
  return {
    beds:placed.every((b,i)=>nestSpace(placed,i,b.x,b.y))?placed:beds,
    dishes:dishes218.map((_,i)=>integer(raw?.dishes?.[i],99)),
    recipes:integer(raw?.recipes,15),
    visits:integer(raw?.visits,7), lastGuest:integer(raw?.lastGuest,1e12),
  };
}
export function moveBed(s,id,x,y,turn){
  const beds=s.cottage.refuge.beds,b=beds[id];
  if(!b?.level||!Number.isInteger(turn)||turn<0||turn>3||!nestSpace(beds,id,x,y))return false;
  b.x=x;b.y=y;b.turn=turn;
  return true;
}
export function upgradeBed(s,i){
  const b=s.cottage.refuge.beds[i],cost=bedCosts[b?.level];
  if(!Number.isInteger(i)||!s.spirits?.pack[i]?.owned||cost==null||!(s.coins>=cost))return "";
  b.level++;s.coins-=cost;
  return FOUR[i].nick+" 有了新的"+bedNames[b.level]+"。";
}
export function cookDish(s,index){
  const recipe=dishes218[index];
  if(!Number.isInteger(index)||!recipe)return {ok:false,msg:"没有这道料理"};
  const {pantry,refuge}=s.cottage;
  if(refuge.dishes[index]>=99)return {ok:false,msg:"点心盒已满，先去灵兽乐园吧。"};
  // Fishing grants a consumable meal and a permanent album entry. Never
  // spend the album counts or evict an aquarium resident.
  if(!(s.meals>=recipe.fish))return {ok:false,msg:"到湖边钓台或风铃海湾钓些鱼吧。"};
  if(!(pantry[recipe.crop]>=1))return {ok:false,msg:"食材不够，去农场看看吧。"};
  s.meals-=recipe.fish;pantry[recipe.crop]--;
  refuge.dishes[index]++;refuge.recipes|=1<<index;
  return {ok:true,msg:recipe.name+" ×1 · 带去灵兽乐园与伙伴分享"};
}
export function mealBonus(s,i,index){
  const b=s.cottage.refuge.beds[i],d=dishes218[index];
  return d.bonus+(i===index?6:0)+3*b.level;
}
export function feedDish(s,i,index){
  const q=s.cottage.refuge,v=s.spirits?.pack[i];
  if(!Number.isInteger(i)||!Number.isInteger(index)||!v?.owned||!dishes218[index]||!q.dishes[index])return "";
  if(v.xp>=300)return "";
  const bonus=Math.min(300-v.xp,mealBonus(s,i,index));
  q.dishes[index]--;
  const level=earn(s,i,bonus);
  return (level||FOUR[i].nick+" 喜欢这道"+dishes218[index].name)+"　灵契 +"+bonus;
}
export const callingNames=["米菈","小满","青羽"];
const lines=[
  ["出门前给你带了瓶果酱，记得装进冒险包。","你的炉火还亮着，我在桥上就看到了。"],
  ["把烤鱼分我一小口好不好？我拿这朵铃光花来换。","你听，小窝里的呼噜声像在打拍子。"],
  ["山顶新落的星矿还带着露水，给你一枚。","今夜要是听见翅膀扇动，是我在替你送信。"]
];
export function caller218(s){
  const hour=hour21(s),day=day21(s);
  if(hour<7||hour>=21||day%5===0)return -1;
  let id=(day-1)%3;
  if(id===1&&s.stage<3||id===2&&s.stage<7||id>0&&s.cottage.guest===id-1)id=0;
  return id;
}
export function welcomeGuest(s,id){
  const q=s.cottage.refuge,d=day21(s);
  if(!Number.isInteger(id)||!lines[id]||caller218(s)!==id)return "";
  const first=q.lastGuest!==d;
  if(first){
    const key=["potions","flowers","ore"][id];
    if(s[key]>=(id===0?999:1e14))return "背包满了，腾出一点位置再接礼物吧。";
    s[key]++;q.lastGuest=d;q.visits|=1<<id;
  }
  return callingNames[id]+"　「"+lines[id][+!first]+"」"+(first?["　绯红药水 +1","　铃光花 +1","　星矿 +1"][id]:"");
}
