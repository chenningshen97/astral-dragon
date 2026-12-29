import {paintSample217} from "./forgePanel217.js";
import {findGear} from "./gear.js";
export function paintMastery(root,s){
 const item=findGear(s,s.gear.equipped.weapon);
 for(const el of root.querySelectorAll(".mst230 canvas[data-mst]")){
  const i=Number(el.dataset.mst);
  paintSample217(el,item,i,s.forge217.skins[i],s.life.outfit);
 }
}
