import { items, keys, rerollBase } from './data/items.js'
export const bagLimit = 12
export const plans = ['暴击割草', '吸血渡劫']
export const referenced = (s, x) => !!x?.uid && s.loadouts.some((plan) => plan?.includes(x.uid))
export const guarded = (s, x) => !!x?.locked || referenced(s, x)
export function putAway(s) {
  if (!s.pending.length || s.bag.length >= bagLimit) return false
  s.bag.push(s.pending.shift())
  return true
}
export function fromBag(s, i) {
  const x = s.bag[i]
  if (!x) return false
  const slot = items[x.id].slot
  const old = s.equipped[slot]
  s.equipped[slot] = x
  if (old) s.bag[i] = old
  else s.bag.splice(i, 1)
  return true
}
export function takeOff(s, slot) {
  if (!s.equipped[slot] || s.bag.length >= bagLimit) return false
  s.bag.push(s.equipped[slot])
  s.equipped[slot] = null
  return true
}
export function savePlan(s, i) {
  if (!plans[i] || !Object.values(s.equipped).some(Boolean)) return false
  // Only assign identifiers when needed. They track individual rolls, even of the same item.
  const used = new Set([...Object.values(s.equipped), ...s.bag].map((x) => x?.uid))
  let id = 1
  s.loadouts[i] = Object.values(s.equipped).map((x) => {
    if (!x) return null
    if (!x.uid) {
      while (used.has(id)) id++
      x.uid = id++
    }
    return x.uid
  })
  return true
}
export function applyPlan(s, i) {
  const plan = s.loadouts[i]
  if (!plan) return '请先保存这套配装'
  const all = [...s.bag, ...Object.values(s.equipped).filter(Boolean)]
  const equipped = {}
  for (let k = 0; k < 10; k++) {
    const uid = plan[k]
    if (uid === null) {
      equipped[k] = null
      continue
    }
    const j = all.findIndex((x) => x.uid === uid && items[x.id].slot === k)
    if (j < 0) return '方案中的装备已缺失'
    equipped[k] = all.splice(j, 1)[0]
  }
  if (all.length > bagLimit) return '背包还需 ' + (all.length - bagLimit) + ' 个空位'
  s.bag = all
  s.equipped = equipped
  return ''
}

export const enhanceCost = (level) => ({
  forgeEssence: 4 + level * 2,
  stardust: 60 * (level + 1) ** 2,
})
export const reforgeCost = (s, x) => ({
  reforgeStones: 1 + Math.floor(x.q / 3),
  stardust: 100 * s.tier * (1 + x.q),
})
export const affordable = (s, cost) => Object.entries(cost).every(([k, v]) => s[k] >= v)
function pay(s, cost) {
  if (!affordable(s, cost)) return false
  for (const [k, v] of Object.entries(cost)) s[k] -= v
  return true
}
export function enhance(s, i) {
  const lv = s.slotEnhances[i]
  if (!Number.isInteger(lv) || lv >= 50 || !pay(s, enhanceCost(lv))) return false
  s.slotEnhances[i]++
  return true
}
export function reforge(s, x, rng = Math.random) {
  if (!x || x.tier >= s.tier || !(s.bag.includes(x) || Object.values(s.equipped).includes(x)))
    return false
  if (!pay(s, reforgeCost(s, x))) return false
  Object.assign(x, rerollBase(s.tier, x.q, rng))
  return true
}
// The receiving item keeps its identity and number of affixes. Empty gear can receive one.
export function transfer(s, index, source, replace) {
  const x = s.bag[index]
  if (!x || guarded(s, x) || !keys.includes(source) || !(source in x.affixes)) return false
  const y = s.equipped[items[x.id].slot]
  if (!y || y.locked) return false
  const dst = y.affixes
  if (source in dst && source !== replace) return false
  if (Object.keys(dst).length && (!keys.includes(replace) || !(replace in dst))) return false
  if (!pay(s, { reforgeStones: 1 })) return false
  if (replace) delete dst[replace]
  dst[source] = x.affixes[source]
  s.bag.splice(index, 1)
  return true
}
