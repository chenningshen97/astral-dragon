import {skyTime} from "./weather.js";

// The four existing 60-second watches keep their original weather boundaries.
const HOURS=[6,9,17,19,30];
export const SEASONS21=["春","夏","秋","冬"];
export const day21=s=>Math.floor(skyTime(s)/240)+1;
export const season21=s=>Math.floor((day21(s)-1)/7)%4;
export function minutes21(s){
 const t=skyTime(s)%240,i=Math.floor(t/60);
 return Math.floor(HOURS[i]*60+(t-i*60)*(HOURS[i+1]-HOURS[i]))%1440;
}
export const hour21=s=>Math.floor(minutes21(s)/60);
export function wait21(s,h){
 const hour=h<6?h+24:h;
 const j=hour>=19?3:hour>=17?2:hour>=9?1:0;
 const target=60*(j+(hour-HOURS[j])/(HOURS[j+1]-HOURS[j]));
 const delta=target-(skyTime(s)%240);
 s.cottage.offset+=delta+(delta<.001?240:0)+.000001;
}
export function sleep21(s){
 const prev=day21(s);
 wait21(s,7);
 if(day21(s)===prev)s.cottage.offset+=240;
}
export function stamp21(s){
 return "第 "+(1+Math.floor((day21(s)-1)/28))+" 年 · "+SEASONS21[season21(s)]+" "+(1+(day21(s)-1)%7)+" 日";
}
