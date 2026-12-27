// Weapon discipline is independent of the equipped item. All four use its
// stats. Only the chosen discipline persists. Never restore a live hitbox.
export const WEAPONS = [
  {name:"星剑", skill:"星落", color:"#b8eaff", desc:"五段剑舞 · 第二击挑飞，重按 J 追空"},
  {name:"双刀", skill:"绯蝶乱舞", color:"#ff9aaa", desc:"近身双切 · K 旋舞三次，末击聚敌"},
  {name:"长枪", skill:"苍龙穿云", color:"#75f7df", desc:"贯穿一线 · 枪尖增伤，K 蓄势破甲"},
  {name:"法杖", skill:"织星天幕", color:"#ddbbff", desc:"远射追星 · K 落下四重星阵，减速聚怪"}
];
export function arsenalState(raw){
  const w=raw?.weapon;
  return {weapon:Number.isInteger(w)&&w>0&&w<WEAPONS.length?w:0};
}


// Both telegraph and collision consume this exact angle.
export function ringGapHalf(m){
  return m.parts?.horn===0 ? .81 : .46;
}
