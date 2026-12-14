import { items } from './data/items.js'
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
