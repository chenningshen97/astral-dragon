export const weapons = [
  ['wand', '星芒法杖', '银河星陨杖', '追踪星弹 → 五连贯穿爆炸星枪', 0.76],
  ['sword', '紫晶飞剑', '万剑归星阵', '环绕飞剑 → 八柄残影剑阵', 0.2],
  ['lightning', '紫霄雷环', '天罚雷域', '范围紫雷 → 双环落雷麻痹', 2.15],
  ['flame', '星焰龙息', '炽星焚天息', '龙炎彗星 → 双龙追踪炎', 2.35],
  ['moon', '双龙星月轮', '蚀月双龙斩', '旋转回旋镖 → 三连巨月轮', 1.85],
  ['scythe', '虚空星镰', '终焉断星镰', '扇形收割 → 270° 斩击，残血处决暴击', 1.45],
  ['book', '太初星典', '创世星陨录', '随机陨石 → 全屏陨石雨与灼烧地带', 2.8],
  ['bow', '星辰神弓', '穹顶贯星弓', '穿透齐射 → 命中分裂三箭', 1.5],
  ['chain', '紫渊锁链', '缚神星链', '链式弹射 → 多目标易伤减速', 1.4],
  ['orb', '黑洞星核', '奇点吞星核', '引力漩涡 → 扩大吸附与持续碾压', 3.6],
].map(([id, name, superName, desc, cd]) => ({ id: 'wp_' + id, name, superName, desc, cd }))
export const pairs = [
  ['wp_wand', 'wp_book', '星穹天罚', '星弹命中有几率召唤迷你陨石'],
  ['wp_sword', 'wp_moon', '剑月星河', '飞剑与月轮同步高速旋转扩圈'],
  ['wp_lightning', 'wp_chain', '雷霆禁域', '锁链弹射引爆二次雷环'],
  ['wp_flame', 'wp_orb', '超新星坍缩', '黑洞消失时引发龙炎大爆炸'],
  ['wp_scythe', 'wp_bow', '幽影追魂', '斩击同时发射六支追踪星矢'],
]
export const resonance = (levels, id) =>
  pairs.find(([a, b]) => (a === id || b === id) && levels[a] === 5 && levels[b] === 5)
export const weapon = (id) => weapons.find((w) => w.id === id)
export const starCost = (n) => [1, 3, 8, 16, 30][n]
export const refines = ['威力', '冷却', '范围']
