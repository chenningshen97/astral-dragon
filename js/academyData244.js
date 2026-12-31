import {WEAPONS} from "./arsenal.js";
// The board stores six sets of small integer records. Completion is derived
// from the bests, never from flags supplied by an imported save.
const fields=["hits","casts","special","peak","extra","finish"];
const value=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,9999999):0;
export const laurels244=["星河剑仙","血月舞姬","苍龙战神","元素贤者","无念剑圣","诸神终焉"];
export const styles244=["万剑御空","绯影连舞","游龙破阵","元素编织","无念剑心","神威重斩"];
export const skins=["琉璃星痕","绯蝶流火","霆渊龙鳞","九曜星砂","月下吹雪","熔金破晓"];
export const guides244=[
 ["U","突刺命中后，朝想去的方向点按普攻。","JJJJJJ","每次追击后有 1.8 秒接下一剑。","L","六次追剑后，落下星河剑阵。"],
 ["U","鬼步起手，也能从回旋起手。","JIJU","可提前输入一轮，亮金后还有 1.2 秒。","L","接中四次即可收尾，十二接威力封顶。"],
 ["L","跃起砸落，命中后六秒内每次攻击引雷。","O","趁雷势发动连续刺击，靠近目标。","J","继续追击。首领免挑空，改为破韧。"],
 ["U","先以一种元素起手。","IO","再按两枚符文，顺序会改变法术。","J","在 1.8 秒内追加普攻，使法术超载。"],
 ["I","机偶扇面转金时架刀，抵住斩击。","II","连挡时能立刻再架刀，逐次迎击。","L","连续反击三次，拔刀后收鞘引爆。"],
 ["L","蓄满松手，按住到底也能自动重斩。","LL","每次收势后再次蓄满，连续重斩三次。","L","第四刀劈落。蓄力时也能按 {I} 格挡。"]
];
export const goals244=[
 [["hits",1,"突围","命中敌人"],["special",1,"掠星","幻剑追击"],["peak",3,"疾行","连续追剑"],["peak",6,"御空","连续追剑"],["finish",1,"归宗","星河剑阵命中"]],
 [["special",1,"起舞","连舞接招"],["peak",4,"穿花","连续接招"],["finish",1,"收刀","绯影终舞命中"],["peak",8,"逐月","连续接招"],["peak",12,"绯夜","连续接招"]],
 [["hits",1,"锋芒","命中敌人"],["special",1,"引霆","雷击命中"],["peak",4,"破阵","单次附雷期间雷击"],["extra",1,"凌空","枪尖或空中追击"],["peak",8,"雷鸣","单次附雷期间雷击"]],
 [["casts",1,"燃星","发动元素技能"],["special",1,"编织","组合施法"],["extra",1,"超载","普攻追加超载"],["peak",2,"双曜","不同法术"],["peak",3,"星图","不同法术"]],
 [["casts",1,"拔刀","发动太刀技能"],["special",1,"听风","成功反击"],["peak",2,"连镜","连续反击"],["peak",3,"无念","连续反击"],["finish",1,"芳华","强化一闪命中"]],
 [["hits",1,"开山","命中敌人"],["special",1,"破岳","完美重斩"],["peak",2,"叠浪","连续完美重斩"],["peak",3,"千钧","连续完美重斩"],["finish",1,"陨落","强化重斩命中"]]
];
function medals(w,best){
 let n=0;
 for(let i=0;i<5;i++){
  const item=goals244[w][i];
  if(best[item[0]]>=item[1])n|=1<<i;
 }
 return n;
}
export function normalize244(raw){
 const best=WEAPONS.map((_,w)=>{
  const row={};
  for(const key of fields)row[key]=value(raw?.best?.[w]?.[key]);
  return row;
 });
 return {best,medals:best.map((row,w)=>medals(w,row))};
}
export function master244(s,w){
 return s?.academy244?.medals?.[w]===31;
}
export function record244(s,w,stats){
 if(!stats||!Number.isInteger(w)||w<0||w>=6)return false;
 const a=s.academy244??=normalize244();
 const best=a.best[w];
 let changed=false;
 for(const k of fields){
  const n=value(stats[k]);
  if(n>best[k]){best[k]=n;changed=true;}
 }
 if(changed)a.medals[w]=medals(w,best);
 return changed;
}
export function completed244(bits){
 let n=0;
 for(let i=0;i<5;i++)n+=(bits>>i)&1;
 return n;
}
