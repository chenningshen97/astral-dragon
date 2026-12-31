// Bond is additive. There is no use of a wall clock, starvation, or daily reset.
// Saved memories drive behaviour and dialogue, including the first shared rain.
export const companions=["青龙 · 听澜","白虎 · 照雪","朱雀 · 绯翎","玄武 · 沉砚","星麒麟 · 归星"];
export const traits=["黏人","傲娇","贪吃","胆小","勇敢","调皮"];
export const favourite=[0,6,1,5,3,2];
export const stages=["星尘蛋","幼年麒麟","星辉麒麟","太初星神"];
export const care=["摸头","揉脸","挠下巴","抱起来","喂星果","小睡","泡泡浴","梳毛"];
export const rainBit=256,trailBit=512;
const kinds=[4,5,1,2,0];
const num=(v,max,d=0)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):d;
export function packState(old){
 return {
  chosen:num(old?.chosen,4),
  animals:companions.map((_,i)=>{
   const v=old?.animals?.[i];
   return {bond:num(v?.bond,100),mood:num(v?.mood,100,58),temper:num(v?.temper,5,kinds[i]),
    memories:num(v?.memories,1023),last:num(v?.last,7,-1),steps:Number.isFinite(v?.steps)?Math.max(0,Math.min(v.steps,12000)):0};
  })
 };
}
export function canHatch(d){
 const n=d.hatched;
 if(n>=3)return "";
 const a=d.pack.animals[4],ch=[1,5,12][n],bond=[6,34,70][n];
 if(d.chapter<ch)return "完成第 "+ch+" 章";
 if(a.bond<bond)return "信赖达到 "+bond;
 return "";
}
export function remain(d){
 return d.hatched===3?"已领悟星辰领域":canHatch(d)||"再陪伴一次";
}
export function remember(d,i,flag){
 const a=d.pack.animals[i];
 if(a.memories&flag)return false;
 a.memories|=flag;
 a.bond=Math.min(100,a.bond+3);a.mood=Math.min(100,a.mood+5);
 return true;
}
export function bond(d,i,j){
 if(!Number.isInteger(i)||!Number.isInteger(j)||!care[j]||!companions[i]||(i===4&&d.chapter<1))return null;
 const a=d.pack.animals[i],old=a.bond,liked=j===favourite[a.temper];
 const repeat=j===a.last;
 a.bond=Math.min(100,old+(repeat?1:liked?11:7));
 a.mood=Math.min(100,a.mood+(liked?15:repeat?1:7));a.last=j;a.memories|=1<<j;
 const evolve=i===4&&d.hatched<3&&!canHatch(d);
 if(evolve)d.hatched++;
 return {gain:a.bond-old,liked,evolve};
}
export function join(d,i,pos){
 if(!Number.isInteger(i)||i<0||i>3||(pos!==0&&pos!==1)||d.pair[pos]===i)return false;
 if(d.pair[1-pos]===i)d.pair[1-pos]=d.pair[pos];
 d.pair[pos]=i;return true;
}
