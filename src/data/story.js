import { items } from './items.js'

const equipped = (s) => Object.values(s.equipped).filter(Boolean)
const setCount = (s) => {
  const counts = [0, 0, 0, 0, 0, 0]
  for (const piece of equipped(s)) counts[items[piece.id].set]++
  return Math.max(...counts)
}
const counters = {
  worn: (s) => equipped(s).length,
  forge: (s) => s.forgeLv,
  team: (s) => s.petTeam.length,
  rush: (s) => s.rushWins,
  set: setCount,
  tier: (s) => s.tier,
  book: (s) => s.collection.length,
  escort: (s) => s.escort.length,
  draw: (s) => s.totals.draw,
  stars: (s) => Math.max(...Object.values(s.weapons)),
  kills: (s) => s.totals.kills,
  hits: (s) => s.totals.forge,
  runs: (s) => s.totals.runs,
  endless: (s) => s.rogueBest.endless.lv,
  daily: (s) => s.rogueBest.daily.lv,
  pets: (s) => Object.values(s.pets).filter(Boolean).length,
  wash: (s) => Object.values(s.refines).filter(Boolean).length,
}
export const milestones = [
  ['穿戴 3 件装备', 'worn', 3, 'crystals', 10, 'gear'],
  ['聚星炉升至 Lv.2', 'forge', 2, 'petTickets', 3, 'furnace'],
  ['上阵 1 只星灵', 'team', 1, 'stardust', 360, 'pets'],
  ['通关 1 次星渊速通', 'rush', 1, 'crystals', 25, 'abyss'],
  ['激活任意 2 件套', 'set', 2, 'stardust', 600, 'gear'],
  ['突破至第 2 重', 'tier', 2, 'essence', 4, 'break'],
  ['派出 2 件护航神器', 'escort', 2, 'crystals', 15, 'weapons'],
  ['图鉴收集 12 件装备', 'book', 12, 'stardust', 900, 'codex'],
  ['聚星炉升至 Lv.4', 'forge', 4, 'crystals', 20, 'furnace'],
  ['穿满 10 个装备槽', 'worn', 10, 'petTickets', 5, 'gear'],
  ['任意神器升至 3 星', 'stars', 3, 'cores', 4, 'weapons'],
  ['洗炼 1 件神器', 'wash', 1, 'stardust', 1200, 'weapons'],
  ['突破至第 7 重', 'tier', 7, 'petTickets', 6, 'break'],
  ['上阵 2 只星灵', 'team', 2, 'crystals', 25, 'pets'],
  ['无尽星渊达到 Lv.15', 'endless', 15, 'essence', 10, 'abyss'],
  ['激活任意 4 件套', 'set', 4, 'crystals', 35, 'gear'],
  ['累计敲碎 60 枚星晶', 'hits', 60, 'stardust', 3800, 'ten'],
  ['突破至第 10 重', 'tier', 10, 'crystals', 40, 'break'],
  ['每日秘境达到 Lv.20', 'daily', 20, 'cores', 8, 'abyss'],
  ['累计结算 4 场试炼', 'runs', 4, 'essence', 16, 'abyss'],
  ['聚星炉升至 Lv.8', 'forge', 8, 'petTickets', 12, 'furnace'],
  ['突破至第 13 重', 'tier', 13, 'crystals', 50, 'break'],
  ['派出 3 件护航神器', 'escort', 3, 'stardust', 12000, 'weapons'],
  ['试炼累计击杀 3000 只', 'kills', 3000, 'essence', 18, 'abyss'],
  ['图鉴收集 40 件装备', 'book', 40, 'crystals', 60, 'codex'],
  ['突破至第 16 重', 'tier', 16, 'petTickets', 18, 'break'],
  ['上阵 3 只星灵', 'team', 3, 'stardust', 36000, 'pets'],
  ['任意神器升至 5 星', 'stars', 5, 'crystals', 70, 'weapons'],
  ['突破至第 19 重', 'tier', 19, 'petTickets', 20, 'break'],
  ['无尽星渊达到 Lv.35', 'endless', 35, 'crystals', 90, 'abyss'],
  ['聚星炉升至 Lv.15', 'forge', 15, 'stardust', 100000, 'furnace'],
  ['突破至第 24 重', 'tier', 24, 'forgeEssence', 200, 'break'],
]
export function currentGoal(s) {
  const row = milestones[s.story]
  if (!row) return null
  const [name, key, n, currency, reward, to] = row
  const count = Math.min(n, counters[key](s))
  return { name, count, n, currency, reward, to, ready: count === n }
}
export function claimGoal(s) {
  const g = currentGoal(s)
  if (!g?.ready) return
  s[g.currency] += g.reward
  s.story++
  return g
}
