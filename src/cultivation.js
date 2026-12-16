import { rollItem, stats, items, forgeCost } from './data/items.js'
import { tiers, petSlots, weaponSlots } from './data/tiers.js'
import { starCost } from './data/weapons.js'
import { shardsNeeded, drawCost, drawPet } from './data/pets.js'
import { bump } from './save.js'

import { guarded, bagLimit } from './inventory.js'
export const batchSize = (s) => (s.tier >= 4 ? 10 : 5)
export function recycleBag(s, i) {
  const x = s.bag[i]
  if (!x || guarded(s, x)) return
  s.bag.splice(i, 1)
  return refineLoot(s, x)
}
export function refineLoot(s, item) {
  const count = (item.q + 1) * Math.pow(1.36, item.tier - 1)
  const exp = Math.round(2.3 * count),
    stardust = Math.round(12 * count)
  const forgeEssence = item.q + 1 + Math.floor(item.tier / 4)
  s.forgeEssence += forgeEssence
  s.exp += exp
  s.stardust += stardust
  return { exp, stardust, forgeEssence }
}
export function keep(s, item) {
  const { better, epic, special } = s.filters
  return (
    (!better || stats(s, item).power > stats(s).power) &&
    (!epic || item.q >= 3) &&
    (!special || item.affixes.crit || item.affixes.lifesteal)
  )
}
export function forge(s, n = 1, target = -1, precise = false) {
  if (
    target !== -1 &&
    (!Number.isInteger(target) ||
      target < 0 ||
      target >= 6 ||
      n !== 1 ||
      !s.targetedCrystals[target])
  )
    return
  if (s.pending.length || (target === -1 && s.crystals < n) || (n !== 1 && n !== batchSize(s)))
    return
  if (target === -1) s.crystals -= n
  else s.targetedCrystals[target]--
  bump(s, 'forge', n)
  precise = precise && n === 1 && target === -1
  if (precise) s.precise++
  let top = 0
  for (let i = 0; i < n; i++) {
    const x = rollItem(s, Math.random, target, precise)
    if (!s.collection.includes(x.id)) s.collection.push(x.id)
    top = Math.max(top, x.q)
    if (n === 1 || keep(s, x)) s.pending.push(x)
    else refineLoot(s, x)
  }
  return top
}
export function decide(s, equip) {
  const x = s.pending[0]
  if (!x) return
  const k = items[x.id].slot,
    old = s.equipped[k]
  const protect = guarded(s, old)
  if (equip && protect && s.bag.length >= bagLimit) return false
  s.pending.shift()
  if (equip) s.equipped[k] = x
  if (equip && protect) {
    s.bag.push(old)
    return
  }
  const recycle = equip ? old : x
  return recycle && refineLoot(s, recycle)
}
export function upgradeForge(s) {
  const cost = forgeCost(s.forgeLv)
  if (s.forgeLv >= 20 || s.stardust < cost) return false
  s.stardust -= cost
  s.forgeLv++
  return true
}
export function canPromote(s) {
  const t = tiers[s.tier]
  return !!t && s.exp >= t.exp && s.tribulationCores >= t.cores
}
export function promote(s, duel = null) {
  const t = tiers[s.tier]
  if (!canPromote(s)) return false
  if (
    t.cores &&
    !(duel?.duel && duel.s === s && duel.tier === s.tier && duel.state === 'over' && duel.won)
  )
    return false
  s.tribulationCores -= t.cores
  s.exp -= t.exp
  for (const [k, n] of Object.entries(t.gift)) s[k] += n
  s.tier++
  return true
}
export function summon(s, ticket) {
  if (ticket ? s.petTickets < 1 : s.stardust < drawCost) return
  if (ticket) s.petTickets--
  else s.stardust -= drawCost
  const p = drawPet()
  bump(s, 'draw')
  if (!s.pets[p.id]) s.pets[p.id] = 1
  else if (s.pets[p.id] === 5) s.stardust += 100
  else s.shards[p.id]++
  return p
}
export function star(s, id) {
  if (id in s.pets) {
    const n = s.pets[id],
      need = shardsNeeded[n]
    if (!n || !need || s.shards[id] < need) return false
    s.shards[id] -= need
    s.pets[id]++
  } else {
    const n = s.weapons[id],
      need = starCost(n)
    if (!need || s.essence < need) return false
    s.essence -= need
    s.weapons[id]++
  }
  return true
}
export function wash(s, id) {
  if (!s.weapons[id] || !s.cores || s.stardust < 80) return false
  s.cores--
  s.stardust -= 80
  s.refines[id] = { type: Math.floor(Math.random() * 3), value: 5 + Math.floor(Math.random() * 11) }
  return true
}
export function toggle(s, id) {
  const isPet = id in s.pets,
    team = isPet ? s.petTeam : s.escort
  if (!(isPet ? s.pets : s.weapons)[id]) return '请先解锁'
  if (team.includes(id)) {
    if (!isPet && team.length === 1) return '至少保留一件护航神器'
    team.splice(team.indexOf(id), 1)
  } else if (team.length >= (isPet ? petSlots : weaponSlots)(s.tier)) {
    return isPet ? '星灵槽已满，第 3、6 重增开槽位' : '护航位已满，第 2、5 重增开槽位'
  } else team.push(id)
  return ''
}
