// The clock drives schedules only. Every reward has a per-slot day stamp,
// and crop deadlines still use the original absolute clock.
import {day21,hour21} from "./calendar21.js";
import {weatherAt} from "./weather.js";

const valid=(v,max,empty=0)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:empty;
export function household220(src){
 const vec=(key,max)=>Array.from({length:4},(_,i)=>valid(src?.[key]?.[i],max));
 return {
  away:valid(src?.away,15),robes:valid(src?.robes,15),
  helped:vec("helped",1e12),seen:vec("seen",7),spoke:vec("spoke",1e12),
  treated:vec("treated",1e12),stories:valid(src?.stories,15),
  // appointment code = 3 * resident + outing, -1 means no plans.
  meeting:valid(src?.meeting,11,-1)
 };
}
export const duties220=["flowers","farm","park","glass"];
export const lodging220=["study","orchard","bedroom","pantry"];
export const outings220=["湖边垂钓","并肩看晚霞","许愿流星雨"];
export const labour220=["采绯星莓","浇灌田地","喂食神兽","采月薄荷"];
export const venue220=["pier","orchard","orchard"];
export const action220=["系祈愿铃","折纸船","致骑士礼","撒花饼"];
export const attire220=["花见小袖","潮音水手服","初雪绒衣","麦香围裙"];
export function meeting220(s,i){
 const n=s.cottage.household?.meeting;
 return n>=0&&i===Math.floor(n/3)&&s.sky?.saga?.bond?.[i]>=20?n%3:-1;
}
export function where220(s,i,hour=hour21(s),sky=weatherAt(s)){
 const date=meeting220(s,i);
 if(date>=0)return venue220[date];
 if(!s.sky?.saga?.house?.[i])return "";
 // Different wake-up, evening walk and sleep times; on a cold watch
 // residents gather around the two fireplaces before retiring.
 if(hour>=8&&hour<17)return duties220[i];
 if((sky.weather==="snow"||sky.weather==="storm")&&hour>=17&&hour<21)
   return i%2?"pantry":"room";
 if(hour>=17&&hour<18+(i%2))return ["yard","pier","flowers","pasture"][i];
 if(hour===7&&(i===1||i===2))return i===1?"yard":"pasture";
 return lodging220[i];
}
export function helped220(s,i){
 return s.cottage.household.helped[i]===day21(s);
}
