// Weapon discipline is independent of the equipped item. All six use its
// stats. Only the chosen discipline persists. Never restore a live hitbox.
export const WEAPONS = [
  {name:"星剑", ultimate:"星龙·断夜", release:.78, film:"duanye.mp4", skill:"星落", color:"#b8eaff", desc:"五段剑舞 · 第二击挑飞，重按 J 追空"},
  {name:"双刀", ultimate:"绯蝶·双烬", release:1.04, film:"duanye-twin.mp4", skill:"绯蝶乱舞", color:"#ff9aaa", desc:"近身双切 · K 旋舞三次，末击聚敌"},
  {name:"长枪", ultimate:"苍穹·贯虹", release:1.06, film:"duanye-spear.mp4", skill:"苍龙穿云", color:"#75f7df", desc:"枪尖增伤 · K、L 命中挑飞并引雷 6 秒，首领改为削韧"},
  {name:"法杖", ultimate:"星莲·天陨", release:1.15, film:"duanye-staff.mp4", skill:"织星天幕", color:"#ddbbff", desc:"远射追星 · K 落下四重星阵，减速聚怪"},
  {name:"太刀", ultimate:"镜月·一闪", release:1.08, film:"duanye-moon.mp4", skill:"霁月居合", color:"#a5e7ff", desc:"纳刀反击 · K 迎击，心眼满层时 L 强化一闪"},
  {name:"巨剑", ultimate:"蚀日·崩岳", release:1.12, film:"duanye-heavy.mp4", skill:"断岳", color:"#ffcf84", desc:"重斩破甲 · K 飞身撼地，L 蓄力减伤并打出裂岩波"}
];
export function arsenalState(raw){
  const w=raw?.weapon;
  return {weapon:Number.isInteger(w)&&w>0&&w<WEAPONS.length?w:0};
}


// Both telegraph and collision consume this exact angle.
export function ringGapHalf(m){
  return m.parts?.horn===0 ? .81 : .46;
}
