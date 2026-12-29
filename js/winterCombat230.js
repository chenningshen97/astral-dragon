// Snapshot the real build once, at the start of a winter encounter.
// Depletion belongs to this encounter only. The story character never
// loses HP to a rehearsal or a failed snow attempt.
import {stats} from "./story.js";
import {findGear,weaponStyle} from "./gear.js";
import {forgeStage} from "./forge217.js";
import {masteryFactor} from "./mastery230.js";
const {min,max,round,log2}=Math;
export const reach230=[173,137,252,401,217,194];
export const pace230=[.285,.195,.33,.35,.311,.465];
const weight=[1,.73,1.13,1.07,1.12,1.78];
export const pacts230=["风眼追星","碎冰裂爪","焚雪回春","玄冰护体"];
export const pactHints230=["御风再延长 1.5 秒","冲击威力再增 45%","额外回复 12% 生命","护体再延长 1.4 秒"];
export function winterKit(s,p,base){
 p.ars.skill??={weapon:0,index:0,life:0};
 if(!s)return {max:base,hp:base,scale:1,hardness:1,ward:1,power:1,energy:1,speed:1,dash:1,cool:1,attack:16,rate:0,strength:1,seed:23};
 const st=stats(s),w=findGear(s,s.gear.equipped.weapon);
 p.ars.weapon=s.arsenal.weapon;
 p.forge217=s.forge217;p.rating={rank:w?.rarity||0};
 p.tempering=forgeStage(w?.enhance);p.style=weaponStyle(w).id;
 p.relic219=w?.name==="沧海遗梦";p.wake219=!!w?.wake;
 // Bounded growth keeps four seals and the final eclipse playable both at
 // level one and in a late-game set. Damage is applied in actual HP units.
 const scale=1+.14*max(0,log2(st.atk/16)),hardness=1+.095*log2(1+(s.level-1)/5);
 const vitality=1+.083*max(0,log2(st.max/120));
 return {max:st.max,hp:max(1,min(st.max,s.hp)),attack:st.atk,scale,hardness,
   ward:(st.max/base)*(1-st.damageReducePct)*(1+.5*(hardness-1))/vitality,
   power:1+(st.power-1)*.65,energy:st.energyGainMult,speed:st.speedMult,dash:st.dashCoolMult,
   cool:st.artCoolMult,rate:st.critRate,strength:st.critMult,seed:824531};
}
export function winterDamage(s,kit,form,ride,base,foe,dist,art,precise,life){
 const crit=(kit.seed=Math.imul(16807,kit.seed)>>>0)/4294967296<kit.rate;
 const bonus=masteryFactor(s,form,foe.hp/foe.max,dist>128,precise||crit,art,ride,life<kit.max*.5);
 let value=base*kit.scale*(art?kit.power:weight[form]);
 if(!art&&form===2&&dist>181)value*=1.24;
 if(!art&&form===4&&precise)value*=1.32;
 return max(1,round(value*bonus*(precise?1.75:1)*(crit?kit.strength:1)));
}
export const wardHit=(kit,value)=>max(1,round(kit.ward*value));
export function mayHunt(s){
 const a=s?.snow222;
 return !!(a&&a.step>=8&&a.room===5&&(a.opened&32));
}
export function selectSnowWeapon(world,p,i){
 if(!Number.isInteger(i)||i<0||i>5)return false;
 const g=world.env.g;
 // Main play is suspended. Do not call equipForm here: that queues a
 // delayed ground attack when the old avatar was mid-swing on departure.
 const a=g?.p?.ars;
 if(a){
  a.weapon=i;a.queue=-1;a.relayForm220=-1;a.switchCd=0;
  a.link=a.linkWindow=0;
 }
 p.ars.weapon=world.s.arsenal.weapon=i;
 return true;
}
