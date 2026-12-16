import { defaultVoyage, validVoyage, refreshVoyage } from './starlink.js'
import { weapons } from './data/weapons.js'
import { pets } from './data/pets.js'
import { petSlots, weaponSlots, expNeed } from './data/tiers.js'
import { slots, items, keys, fxIds } from './data/items.js'
import { milestones } from './data/story.js'
import { bagLimit } from './inventory.js'
export const SAVE_KEY = 'astral-dragon-v1'
const map = (arr, val) => Object.fromEntries(arr.map((x) => [x.id, val]))
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
const counters = () => ({ forge: 0, runs: 0, kills: 0, draw: 0, wins: 0, patrol: 0 })
const daily = () => ({ ...counters(), date: dateKey(), sign: '', claimed: [] })
const best = () => ({ lv: 0, kills: 0, scale: 0, elapsed: 0 })
function progression() {
  return {
    v3Migrated: true,
    voyage: defaultVoyage(),
    coach: { mask: 0, hidden: false },
    music: false,
    precise: 0,
    pulses: 0,
    pulseReady: 0,
    forgeEssence: 0,
    reforgeStones: 3,
    slotEnhances: Array(10).fill(0),
    campaignStage: 1,
    towerFloor: 1,
    raidDate: '',
    raidLeft: 2,
    raidBest: 0,
    raidHistory: [],
    targetedCrystals: Array(6).fill(0),
    autoPilot: false,
    tribulationCores: 0,
    targetWins: Array(6).fill(0),
    patrolSeconds: 0,
  }
}
export function fresh() {
  return {
    version: 1,
    ...progression(),
    lastSavedAt: Date.now(),
    tier: 1,
    exp: 0,
    crystals: 25,
    stardust: 1200,
    petTickets: 5,
    forgeLv: 1,
    cores: 0,
    essence: 3,
    equipped: Object.fromEntries(slots.map((_, i) => [i, null])),
    pending: [],
    bag: [],
    loadouts: [null, null],
    story: 0,
    rushWins: 0,
    weapons: { ...map(weapons, 0), wp_wand: 1 },
    escort: ['wp_wand'],
    refines: map(weapons, null),
    pets: map(pets, 0),
    shards: map(pets, 0),
    petTeam: [],
    rogueBest: { rush: best(), endless: best(), daily: best() },
    daily: daily(),
    totals: counters(),
    achievements: [],
    collection: [],
    filters: { better: true, epic: false, special: false },
    muted: false,
    offline: { seconds: 0, exp: 0, stardust: 0, crystals: 0 },
    auto: false,
  }
}
export function checkDay(s) {
  refreshVoyage(s.voyage, dateKey())
  if (s.raidDate && s.raidDate !== dateKey()) {
    s.raidLeft = 2
    s.raidDate = ''
  }
  if (s.daily.date !== dateKey()) s.daily = daily()
}
export function bump(s, k, n = 1) {
  checkDay(s)
  s.totals[k] += n
  s.daily[k] += n
}
export function patrolLoot(t) {
  return {
    exp: Math.max(1, Math.round(expNeed(t) * 0.00008)),
    stardust: Math.round(3 * 1.22 ** (t - 1)),
  }
}
export function accrue(s, now = Date.now()) {
  const duration = Math.max(
    0,
    Math.min(43200 - s.offline.seconds, Math.floor((now - s.lastSavedAt) / 1000)),
  )
  if (duration > 0) {
    // Differences of cumulative totals keep short sessions from duplicating rewards.
    const before = s.offline.seconds,
      after = before + duration
    const earned = (rate) => Math.floor((after * rate) / 3600) - Math.floor((before * rate) / 3600)
    s.offline.crystals += Math.floor((s.patrolSeconds + duration) / 1200)
    s.patrolSeconds = (s.patrolSeconds + duration) % 1200
    s.offline.exp += earned(expNeed(s.tier) * 0.012)
    s.offline.stardust += earned(240 * 1.25 ** (s.tier - 1))
    s.offline.seconds = after
  }
  s.lastSavedAt = now
  checkDay(s)
}
export function claim(s) {
  s.crystals += s.offline.crystals
  s.exp += s.offline.exp
  s.stardust += s.offline.stardust
  s.offline = { seconds: 0, exp: 0, stardust: 0, crystals: 0 }
}
function guard(v) {
  if (!v) throw Error('存档格式或数值无效')
}
const num = (n, hi = Number.MAX_SAFE_INTEGER, lo = 0) =>
  Number.isSafeInteger(n) && n >= lo && n <= hi
function validateItem(x) {
  guard(
    x &&
      num(x.id, 59) &&
      num(x.q, 6) &&
      num(x.tier, 24, 1) &&
      ['atk', 'hp', 'def'].every((k) => num(x[k], 1e8, 1)),
  )
  guard(x.uniqueFx === undefined || (x.q >= 5 && fxIds.includes(x.uniqueFx)))
  guard(
    Object.entries(x.affixes).every(
      ([k, v]) => keys.includes(k) && Number.isFinite(v) && v >= 0 && v <= 0.1,
    ),
  )
}
export function validate(s) {
  guard(s?.version === 1 && num(s.tier, s.v3Migrated === true ? 24 : 8, 1) && num(s.forgeLv, 20, 1))
  // Do migration on a copy: an invalid import must not partially upgrade a live save.
  if (s.v3Migrated !== true) {
    const next = JSON.parse(JSON.stringify(s))
    const mapTier = (t) => {
      guard(num(t, 8, 1))
      return (t - 1) * 3 + 1
    }
    next.tier = mapTier(next.tier)
    for (const x of [...Object.values(next.equipped), ...(next.bag || []), ...next.pending]) {
      if (x) x.tier = mapTier(x.tier)
    }
    next.reforgeStones = (next.reforgeStones ?? 0) + 3
    next.v3Migrated = true
    return Object.assign(s, validate(next))
  }
  // 4.1 stored a shared browser flag without identity. Infer completed actions from this save only.
  if (s.coach === undefined) {
    const mask =
      (s.totals?.forge ? 1 : 0) |
      (s.pulses ? 2 : 0) |
      (s.voyage?.wins || s.voyage?.longest || s.voyage?.run?.turn ? 4 : 0) |
      (s.totals?.runs ? 8 : 0)
    s.coach = {
      mask,
      hidden: !!(
        s.tier > 1 ||
        s.story > 0 ||
        s.totals?.runs ||
        s.voyage?.wins ||
        s.totals?.forge > 2
      ),
    }
  }
  guard(s.coach && num(s.coach.mask, 15) && typeof s.coach.hidden === 'boolean')
  for (const [k, v] of Object.entries(progression())) if (s[k] === undefined) s[k] = v
  guard(
    validVoyage(s.voyage) &&
      typeof s.music === 'boolean' &&
      num(s.precise) &&
      num(s.pulses) &&
      num(s.pulseReady),
  )
  s.pulseReady = Math.min(s.pulseReady, Date.now() + 20000)
  if (s.offline.crystals === undefined) s.offline.crystals = 0
  for (const k of ['forgeEssence', 'reforgeStones', 'tribulationCores', 'raidBest'])
    guard(num(s[k]))
  for (const [v, n, max] of [
    [s.slotEnhances, 10, 50],
    [s.targetedCrystals, 6],
    [s.targetWins, 6],
  ])
    guard(Array.isArray(v) && v.length === n && v.every((x) => num(x, max)))
  guard(num(s.campaignStage, 101, 1) && num(s.towerFloor, Number.MAX_SAFE_INTEGER, 1))
  guard(num(s.raidLeft, 2) && typeof s.autoPilot === 'boolean' && num(s.patrolSeconds, 1199))
  const validDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
  guard(s.raidDate === '' || validDay(s.raidDate))
  guard(
    Array.isArray(s.raidHistory) &&
      s.raidHistory.length <= 10 &&
      s.raidHistory.every((r) => validDay(r.date) && num(r.damage)),
  )
  guard(num(s.offline.crystals))
  for (const k of ['exp', 'lastSavedAt', 'crystals', 'petTickets', 'stardust', 'cores', 'essence'])
    guard(num(s[k]))
  guard(num(s.offline.seconds, 43200) && num(s.offline.exp) && num(s.offline.stardust))
  guard(Object.keys(s.equipped).length === 10)
  slots.forEach((_, i) => {
    const x = s.equipped[i]
    if (x !== null) {
      validateItem(x)
      guard(items[x.id].slot === i)
    }
  })
  guard(Array.isArray(s.pending) && s.pending.length <= 10)
  s.pending.forEach(validateItem)
  // Version 1 is also the encrypted account payload. Never change the storage namespace.
  if (s.bag === undefined) s.bag = []
  if (s.story === undefined) s.story = 0
  if (s.loadouts === undefined) s.loadouts = [null, null]
  if (s.rushWins === undefined)
    s.rushWins =
      s.rogueBest?.daily?.elapsed < 180 && s.rogueBest?.rush?.elapsed >= 180 ? s.totals.wins : 0
  guard(num(s.story, milestones.length) && num(s.rushWins))
  guard(Array.isArray(s.bag) && s.bag.length <= bagLimit)
  s.bag.forEach(validateItem)
  const ids = new Map()
  for (const piece of [...Object.values(s.equipped), ...s.bag, ...s.pending]) {
    if (!piece) continue
    if (piece.q >= 5 && !piece.uniqueFx)
      piece.uniqueFx = fxIds[(piece.id + piece.atk + piece.hp) % fxIds.length]
    guard(piece.locked === undefined || typeof piece.locked === 'boolean')
    if (piece.uid !== undefined) {
      guard(
        num(piece.uid, Number.MAX_SAFE_INTEGER, 1) &&
          !ids.has(piece.uid) &&
          !s.pending.includes(piece),
      )
      ids.set(piece.uid, items[piece.id].slot)
    }
  }
  guard(Array.isArray(s.loadouts) && s.loadouts.length === 2)
  for (const plan of s.loadouts)
    if (plan !== null)
      guard(
        Array.isArray(plan) &&
          plan.length === 10 &&
          plan.every((id, k) => id === null || ids.get(id) === k),
      )
  for (const { id } of weapons) {
    const r = s.refines[id]
    guard(num(s.weapons[id], 5) && (r === null || (num(r.type, 2) && num(r.value, 15, 1))))
  }
  for (const { id } of pets) guard(num(s.pets[id], 5) && num(s.shards[id]))
  for (const [a, all, d, max] of [
    [s.petTeam, pets, s.pets, petSlots(s.tier)],
    [s.escort, weapons, s.weapons, weaponSlots(s.tier)],
  ]) {
    guard(
      Array.isArray(a) &&
        new Set(a).size === a.length &&
        a.length <= max &&
        a.every((id) => all.some((p) => p.id === id) && d[id] > 0),
    )
  }
  guard(s.escort.length > 0)
  for (const k of Object.keys(counters())) guard(num(s.totals[k]) && num(s.daily[k]))
  for (const mode of ['rush', 'daily', 'endless']) {
    const b = s.rogueBest[mode]
    guard(
      num(b.kills) &&
        num(b.elapsed) &&
        num(b.lv) &&
        Number.isFinite(b.scale) &&
        b.scale >= 0 &&
        b.scale <= 3.1,
    )
  }
  for (const a of [s.daily.claimed, s.collection, s.achievements])
    guard(Array.isArray(a) && new Set(a).size === a.length && a.every((i) => num(i, 59)))
  for (const k of ['better', 'epic', 'special']) guard(typeof s.filters[k] === 'boolean')
  guard(typeof s.muted === 'boolean' && typeof s.auto === 'boolean')
  guard(typeof s.daily.sign === 'string' && typeof s.daily.date === 'string')
  return s
}
export function encode(s) {
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(s)), (c) => String.fromCharCode(c)).join(''),
  )
}
export function decode(code) {
  return validate(
    JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(code.trim()), (v) => v.charCodeAt(0))),
    ),
  )
}
export function persist(s) {
  try {
    s.lastSavedAt = Date.now()
    localStorage.setItem(SAVE_KEY, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}
export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return fresh()
    const s = validate(JSON.parse(raw))
    accrue(s)
    return s
  } catch {
    try {
      localStorage.setItem(SAVE_KEY + '-backup', localStorage.getItem(SAVE_KEY))
    } catch {}
    return fresh()
  }
}
