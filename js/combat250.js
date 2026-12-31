import {relicFactor250,relicPerks250} from "./relic250.js";

const strikes=new Set(["sword","swordwave","aircut","charge","execute","plunge","pierce","nova","parry","spell","return","starsword"]);
export function direct250(source,meta){
 return !!meta?.extra244||!meta?.passive242&&(strikes.has(source)||source==="echo"&&meta?.beat>=0);
}
export function factor250(f,w,crit,art,low,bonus=false){
 const s=f.a.s;
 let mul=relicFactor250(s,w,crit,art,low,f.weave.count);
 if(bonus)mul*=1+relicPerks250(s,w).extra;
 if(w===1&&f.ascend.moon>0)mul*=1.10;
 return mul;
}
export function drain250(f,w,dmg){
 const rate=relicPerks250(f.a.s,w).leech;
 if(!rate||dmg<=0)return 0;
 const total=f.ascend.leech+dmg*rate;
 f.ascend.leech=total%1;
 return Math.floor(total);
}
export function ward250(f){return 1-relicPerks250(f.a.s,f.weapon).ward;}
export function armour250(f){
 const c=f.cast;
 return c?.id===23&&(c.holding||c.u<.53);
}
