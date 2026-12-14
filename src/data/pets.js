export const pets = [
  [
    'fatfish',
    '大肥鱼·星海锦鲤',
    'SSR',
    8,
    '每 8 秒恢复 8% 生命，冲撞击退敌群',
    '星晶掉落 +15%～40%，暴击 +5%',
  ],
  ['starfox', '星尘九尾狐', 'SR', 4, '每 4 秒发射 3 枚追踪狐火', '暴击 +6%～18%'],
  ['cat', '紫晶星灵猫', 'SR', 0.65, '冲刺拾取附近经验宝石和金币', '闪避 +6%～18%，移速 +10%'],
  ['owl', '星穹占星鸮', 'SSR', 9, '每 9 秒展开星轨阵，减速 45%', '全武器冷却 -8%～22%'],
  ['phoenix', '炽焰星凰', 'UR', 7, '每 7 秒降下全屏灼烧星羽雨', '暴击伤害 +30%～90%'],
  ['dragonlet', '太初星幼龙', 'UR', 2.35, '随主角的施法节奏喷吐微型紫金龙息', '连击 +8%～22%，吸血 +6%'],
].map(([key, name, rank, cd, skill, aura]) => ({ id: 'pet_' + key, name, rank, cd, skill, aura }))
export const pet = (id) => pets.find((p) => p.id === id)
export const shardsNeeded = [1, 1, 2, 3, 5]
export const drawCost = 300
export function drawPet(rng = Math.random) {
  const r = rng(),
    rank = r < 0.08 ? 'UR' : r < 0.36 ? 'SSR' : 'SR'
  return pets.filter((p) => p.rank === rank)[Math.floor(rng() * 2)]
}
export function addAuras(stats, s) {
  for (const id of s.petTeam) {
    const k = (s.pets[id] - 1) / 4
    switch (id) {
      case 'pet_fatfish':
        stats.drop += 0.15 + 0.25 * k
        stats.crit += 0.05
        break
      case 'pet_starfox':
        stats.crit += 0.06 + 0.12 * k
        break
      case 'pet_cat':
        stats.dodge += 0.06 + 0.12 * k
        stats.speed += 0.1
        break
      case 'pet_owl':
        stats.cd *= 0.92 - 0.14 * k
        break
      case 'pet_phoenix':
        stats.critDmg += 0.3 + 0.6 * k
        break
      case 'pet_dragonlet':
        stats.combo += 0.08 + 0.14 * k
        stats.lifesteal += 0.06
        break
    }
  }
}
