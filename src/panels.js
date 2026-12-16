import { enhanceCost, affordable, reforgeCost } from './inventory.js'
import { uniqueEffects, targetNames } from './data/items.js'
import {
  campaignInfo,
  floorInfo,
  grades,
  rank,
  raidReward,
  thresholds,
  domains,
} from './campaign.js'
import { blessings } from './encounters.js'
import { bagLimit, guarded, plans, referenced } from './inventory.js'
import { batchSize } from './cultivation.js'
import { tiers, weaponSlots, petSlots } from './data/tiers.js'
import {
  slots,
  rarities,
  sets,
  items,
  traits,
  keys,
  stats,
  forgeCost,
  forgeOdds,
} from './data/items.js'
import { weapons, weapon, starCost, pairs, refines, resonance } from './data/weapons.js'
import { pets, shardsNeeded, drawCost } from './data/pets.js'
import { dateKey, patrolLoot } from './save.js'
import { modes, dailyMods, modifiers, carry, passiveDesc, skillName } from './roguelike.js'
import { artKey } from './art.js'
import { clock } from './battleView.js'

export const img = (id, cls = '') => `<img alt="" class="${cls}" src="assets/${id}.webp">`
export const btn = (action, text, cls = '', disable = false) =>
  `<button class="btn ${cls}" data-do="${action}" ${disable ? 'disabled' : ''}>${text}</button>`
export const fmt = (n) => Math.round(n).toLocaleString('en-US')
export const pct = (n) => +(n * 100).toFixed(2) + '%'
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)
const title = (x) => '<h3>' + x + '</h3>'
const row = (left, right) => `<div class="row">${left}${right}</div>`
const card = (content, cls = '') => `<div class="card ${cls}">${content}</div>`
export const group = (...a) => '<div class="group">' + a.join('') + '</div>'
const kv = (k, v) => row('<span>' + k + '</span>', '<b>' + v + '</b>')
export const currencies = {
  crystals: '星晶',
  stardust: '星尘',
  petTickets: '星灵券',
  cores: '洗炼星核',
  tribulationCores: '渡劫星核',
  forgeEssence: '星锻精华',
  reforgeStones: '重铸石',
  essence: '神器精粹',
  exp: '修为',
}
export const gains = (obj) =>
  Object.entries(obj)
    .map(([k, v]) => `<span>${currencies[k]} <em>+${fmt(v)}</em></span>`)
    .join('　')
const goals = [
  ['forge', 5, '敲碎星晶', { crystals: 5, stardust: 120 }],
  ['patrol', 12, '巡游击败魔物', { crystals: 8 }],
  ['draw', 1, '召唤星灵', { petTickets: 1 }],
  ['runs', 1, '完成星渊试炼', { essence: 2, petTickets: 2 }],
  ['kills', 80, '试炼击杀', { crystals: 12 }],
  ['bonus', 1, '星链远征通关', { petTickets: 1, forgeEssence: 6 }],
  ['bonus', 3, '远征三胜', { reforgeStones: 1, crystals: 6 }],
]
const medals = [
  ['forge', 10, '初识星火', { crystals: 10 }],
  ['patrol', 100, '星空巡游者', { petTickets: 5 }],
  ['kills', 500, '斩落繁星', { essence: 8 }],
  ['wins', 1, '破开星渊', { cores: 5, crystals: 20 }],
  ['draw', 20, '群星相伴', { petTickets: 6 }],
  ['forge', 150, '炼星大师', { stardust: 5000 }],
  ['kills', 5000, '星海征服者', { essence: 30 }],
  ['wins', 10, '龙王克星', { crystals: 100 }],
  ['pulses', 12, '星律共鸣', { petTickets: 3 }],
  ['precise', 10, '金色火候', { forgeEssence: 35 }],
  ['longest', 8, '星河入梦', { crystals: 30 }],
  ['breaks', 20, '逆转星轨', { reforgeStones: 3 }],
  ['hardWins', 3, '月蚀之下', { cores: 8, petTickets: 5 }],
  ['bonded', 3, '群星之约', { essence: 18 }],
  ['training', 4, '启程礼', { petTickets: 2, crystals: 8 }],
]
export function tasks(s, daily) {
  const counts = daily
      ? { ...s.daily, bonus: s.voyage.bonus }
      : {
          ...s.totals,
          training: s.coach.mask.toString(2).split('1').length - 1,
          precise: s.precise,
          pulses: s.pulses,
          longest: s.voyage.longest,
          breaks: s.voyage.breaks,
          hardWins: s.voyage.hardWins,
          bonded: s.voyage.bond.filter(Boolean).length,
        },
    claimed = daily ? s.daily.claimed : s.achievements
  return (daily ? goals : medals).map(([key, n, name, reward], i) => ({
    i,
    name,
    desc: daily
      ? ''
      : {
          forge: '敲碎星晶',
          patrol: '巡游击杀',
          kills: '试炼击杀',
          wins: '试炼胜利',
          draw: '召唤星灵',
          pulses: '合击命中',
          training: '新手练习',
          precise: '完美精锻',
          longest: '单次连星',
          breaks: '远征打断',
          hardWins: '蚀月胜利',
          bonded: '结缘旅伴',
        }[key],
    n,
    count: counts[key],
    reward,
    claimed: claimed.includes(i),
    can: !claimed.includes(i) && counts[key] >= n,
  }))
}
export function taskPanel(s, daily) {
  return (
    (daily ? '<p>每日零点刷新 · ' + dateKey() + '</p>' : '<p>累计达成目标，领取一次性奖励</p>') +
    tasks(s, daily)
      .map((x) =>
        card(
          row(
            `<div><b>${x.name}</b>　<small>${x.desc} ${fmt(Math.min(x.n, x.count))} / ${fmt(x.n)}</small><div class="reward">${gains(x.reward)}</div></div>`,
            btn(
              'claimTask:' + Number(daily) + ':' + x.i,
              x.claimed ? '已领取' : x.can ? '领取' : '进行中',
              x.can ? 'gold' : '',
              !x.can,
            ),
          ),
        ),
      )
      .join('')
  )
}
export function wallet(s) {
  return (
    Object.entries(currencies)
      .map(([k, v]) => kv(v, fmt(s[k])))
      .join('') +
    targetNames.map((name, i) => kv(name, fmt(s.targetedCrystals[i]))).join('') +
    '<p>巡游可积累修为与星尘。试炼还会产出星晶、洗炼星核和神器精粹，分别用于锻造、洗炼和神器升星。</p>'
  )
}
export function offline(s) {
  const loot = patrolLoot(s.tier),
    o = s.offline
  return (
    img('ui_chest', 'feature') +
    title('星界巡游收益') +
    `<p>每次击杀获得 ${gains(loot)}<br>离线每小时积累 3 星晶、修为与星尘，最多累计 12 小时。</p>` +
    (o.exp || o.stardust || o.crystals
      ? card(
          kv(
            '已累计',
            Math.floor(o.seconds / 3600) +
              ' 时 ' +
              Math.floor((o.seconds / 60) % 60) +
              ' 分 ' +
              (o.seconds % 60) +
              ' 秒',
          ) + gains({ exp: o.exp, stardust: o.stardust, crystals: o.crystals }),
        ) + btn('collect', '领取全部', 'gold wide')
      : '<p>当前没有待领取的离线收益</p>')
  )
}
export function realms(s) {
  return tiers
    .map((t, i) =>
      card(
        row(
          img(artKey(i + 1), 'thumb') +
            `<div class="grow"><b>第 ${i + 1} 重 · ${t.name}${t.alias && i !== 23 ? ' · ' + t.alias : ''}</b>${i + 1 === s.tier ? ' <em>当前</em>' : ''}<small>试炼 Lv.${t.lv} · ${t.scale.toFixed(2)}×　${t.exp ? '修为 ' + fmt(t.exp) : '初始'}</small><small>${t.cores ? '渡劫星核 ×' + t.cores + ' · ' : ''}${t.reward}</small></div>`,
          '',
        ),
        i + 1 === s.tier ? 'selected' : '',
      ),
    )
    .join('')
}
export function duelPanel(s) {
  const t = tiers[s.tier]
  if (!t) return img(artKey(24), 'feature') + title('太初创世 · 万界星神')
  const need = s.exp < t.exp ? '修为不足' : s.tribulationCores < t.cores ? '渡劫星核不足' : ''
  return (
    img(artKey(s.tier + 1), 'feature') +
    title(
      '第 ' + (s.tier + 1) + ' 重 · ' + t.name + (t.alias && s.tier !== 23 ? ' · ' + t.alias : ''),
    ) +
    kv('所需修为', fmt(s.exp) + ' / ' + fmt(t.exp)) +
    (t.cores
      ? kv('渡劫星核', s.tribulationCores + ' / ' + t.cores) +
        kv('龙王生命 / 攻击', fmt(t.hp) + ' / ' + fmt(t.atk)) +
        '<p>30 秒内击败深渊星龙王。冲刺迎击红线，半血时击碎两枚回血星晶可令龙王虚弱。胜利才消耗星核和修为。</p>'
      : '') +
    card('晋升奖励 · ' + t.reward) +
    btn(
      t.cores ? 'begin:duel' : 'ascend',
      need || (t.cores ? '开始渡劫' : '立即突破'),
      'wide gold',
      !!need,
    ) +
    (t.cores
      ? '<p>星核来自主线首通、镇魔塔、试炼和讨伐。</p>' + btn('campaign', '前往主线', 'wide')
      : '') +
    btn('tiers', '查看 24 重境界', 'wide')
  )
}
function materials(s) {
  return `<div class="stock">${img('ui_essence')}精华 ${fmt(s.forgeEssence)} ${img('ui_reforge')}重铸石 ${s.reforgeStones} ${img('ui_dust')}${fmt(s.stardust)}</div>`
}
function reforgePanel(s, x, where, i) {
  if (!x || x.tier >= s.tier) return ''
  const cost = reforgeCost(s, x)
  return (
    '<p>保留品质、套装、词条和特效，基础属性刷新至第 ' +
    s.tier +
    ' 重。</p>' +
    btn(
      'reforge:' + where + ':' + i,
      '升阶重铸 · ' + cost.reforgeStones + ' 石 + ' + fmt(cost.stardust) + ' 星尘',
      'wide',
      !affordable(s, cost),
    )
  )
}
function enhancePanel(s, i) {
  const lv = s.slotEnhances[i],
    cost = enhanceCost(lv)
  return (
    materials(s) +
    card(
      kv('永久共鸣 +' + lv, '基础属性 +' + lv * 4 + '%') +
        (lv < 50
          ? btn(
              'enhance:' + i,
              '强化 · ' + cost.forgeEssence + ' 精华 + ' + fmt(cost.stardust) + ' 星尘',
              'wide gold',
              !affordable(s, cost),
            )
          : '<em>已达满级</em>') +
        '<small>换装保留 · 每 10 级点亮一档共鸣边框</small>',
    ) +
    reforgePanel(s, s.equipped[i], 'slot', i)
  )
}
export function extract(s, i, source) {
  const x = s.bag[i],
    y = s.equipped[items[x.id].slot]
  const text = (item, k) => traits[k] + ' +' + pct(item.affixes[k])
  const back = btn('piece:' + i, '取消', 'wide')
  if (!source)
    return (
      title('选择要萃取的词条') +
      Object.keys(x.affixes)
        .map((k) => btn('extract:' + i + ':' + k, text(x, k), 'wide'))
        .join('') +
      back
    )
  const dests = Object.keys(y.affixes)
  return (
    title(text(x, source) + ' → ' + items[y.id].name) +
    '<p>将消耗 1 颗重铸石和背包中的「' +
    items[x.id].name +
    '」。点击下方按钮确认转移，操作无法撤销。</p>' +
    (source in y.affixes ? [source] : dests.length ? dests : [''])
      .map((k) =>
        btn(
          'transfer:' + i + ':' + source + ':' + k,
          k ? '确认覆盖 ' + text(y, k) : '写入空词条',
          'wide danger',
        ),
      )
      .join('') +
    back
  )
}
function donation(s, x, i) {
  const y = s.equipped[items[x.id].slot]
  if (!Object.keys(x.affixes).length) return ''
  const note = guarded(s, x)
    ? '锁定或配装保护中'
    : !y
      ? '请先穿戴同部位装备'
      : y.locked
        ? '请先解锁目标装备'
        : !s.reforgeStones
          ? '重铸石不足'
          : ''
  return btn('extract:' + i, '词条萃取 · ' + (note || '消耗 1 重铸石'), 'wide', !!note)
}
function targeted(s) {
  return (
    title('定向锻造') +
    '<p>消耗 1 枚对应星晶，必得指定套装的随机部件。单次锻造不自动炼化。</p><div class="grid">' +
    targetNames
      .map((name, i) =>
        btn(
          'targetForge:' + i,
          name + ' ×' + s.targetedCrystals[i],
          '',
          !s.targetedCrystals[i] || !!s.pending.length,
        ),
      )
      .join('') +
    '</div>' +
    (s.pending.length
      ? btn('compare', '先处理待选装备', 'wide')
      : btn('domains', '前往定向星域', 'wide'))
  )
}
export function furnace(s) {
  const lv = s.forgeLv,
    n = forgeOdds(lv),
    next = forgeOdds(Math.min(20, lv + 1))
  return (
    group(img('ui_forge', 'thumb'), `<b>聚星炉 Lv.${lv}</b>　星尘 ${fmt(s.stardust)}`) +
    card(
      row('品质', '<span>当前　→　下级</span>') +
        rarities
          .map((q, i) =>
            row(
              `<b style="color:${q.color}">${q.name}</b>`,
              `<span>${+n[i].toFixed(2)}%　→　${+next[i].toFixed(2)}%</span>`,
            ),
          )
          .join(''),
    ) +
    btn(
      'forgeUp',
      lv === 20 ? '已达满级' : '升级 · ' + fmt(forgeCost(lv)) + ' 星尘',
      'wide gold',
      lv === 20 || s.stardust < forgeCost(lv),
    ) +
    `<p>长按主界面晶石，在金色区间松手，传说以下提升一个品质。轻点按上表锻造。已完美精锻 ${s.precise} 次。</p>` +
    targeted(s)
  )
}
export function autoPanel(s) {
  return (
    title((s.tier < 4 ? '五连快速' : '十连极速') + ' · 自动筛选') +
    '<p>保留同时满足已勾选条件的装备，其他装备自动炼化。连续锻造遇到保留装备时会暂停。</p>' +
    [
      ['better', '战力更高'],
      ['epic', '史诗及以上'],
      ['special', '含暴击或吸血'],
    ]
      .map(
        ([k, v]) =>
          `<label class="card"><input type="checkbox" data-filter="${k}" ${s.filters[k] ? 'checked' : ''}> ${v}</label>`,
      )
      .join('') +
    (s.tier < 4 ? '<p>第 4 重升级为十连极速锻造</p>' : '') +
    group(
      btn(
        'batch',
        (s.tier < 4 ? '五连' : '十连') + ' · ' + batchSize(s) + ' 星晶',
        '',
        s.crystals < batchSize(s),
      ),
      btn('auto', '连续锻造', 'gold', s.crystals < batchSize(s)),
    )
  )
}
const gearName = (x) =>
  x
    ? `<b class="${x.q === 6 ? 'rainbow' : ''}" style="color:${rarities[x.q].color}">${items[x.id].name}</b>`
    : '<small>未穿戴</small>'
function itemIcon(id, quality = null, empty = false) {
  const color = quality === null ? '#ab92d2' : rarities[quality].color
  const path = 'ui_item_' + String(id).padStart(2, '0')
  return `<span class="item-icon ${empty ? 'empty' : ''} ${quality === 6 ? 'prismatic' : ''}" style="--edge:${color}">${img(path)}</span>`
}
function detail(x, slot) {
  if (!x)
    return '<div class="gearFocus">' + itemIcon(Number(slot), null, true) + '<p>未穿戴</p></div>'
  const item = items[x.id]
  return (
    '<div class="gearFocus">' +
    itemIcon(x.id, x.q) +
    gearName(x) +
    '</div>' +
    `<small>${rarities[x.q].name} · 第 ${x.tier} 重</small><small>${sets[item.set].name}</small>` +
    (x.uniqueFx
      ? '<div class="unique">✦ ' +
        uniqueEffects[x.uniqueFx][0] +
        '<small>' +
        uniqueEffects[x.uniqueFx][1] +
        '</small></div>'
      : '') +
    kv('攻击', fmt(x.atk)) +
    kv('生命', fmt(x.hp)) +
    kv('防御', fmt(x.def)) +
    keys
      .map((k) => kv(traits[k], x.affixes[k] ? '<em>+' + pct(x.affixes[k]) + '</em>' : '—'))
      .join('')
  )
}
export function comparison(s) {
  const x = s.pending[0],
    slot = items[x.id].slot,
    diff = stats(s, x).power - stats(s).power
  return (
    title(
      slots[slot] +
        '　战力 <span class="' +
        (diff >= 0 ? 'up' : 'down') +
        '">' +
        (diff >= 0 ? '+' : '') +
        fmt(diff) +
        (diff >= 0 ? ' ↑' : ' ↓') +
        '</span>',
    ) +
    `<div class="compare">${card('<small>当前穿戴</small>' + detail(s.equipped[slot], slot))}${card('<small>新装备</small>' + detail(x), 'selected')}</div>` +
    '<p>' +
    (guarded(s, s.equipped[slot])
      ? '原装备受保护，换下时移入背包'
      : s.equipped[slot]
        ? '换装会炼化旧装备，可先存入背包再交换'
        : '可直接穿戴，或留在背包中凑套装') +
    '</p>' +
    group(
      btn('recycle', '炼化'),
      btn(
        'stash',
        s.bag.length === bagLimit ? '背包已满' : '存入背包',
        '',
        s.bag.length >= bagLimit,
      ),
      btn('equip', '一键换装', 'gold', guarded(s, s.equipped[slot]) && s.bag.length >= bagLimit),
    ) +
    (s.bag.length === bagLimit ? btn('bag', '整理背包', 'wide') : '')
  )
}
const lockedNote = (s, x) => (x?.locked ? '已锁定' : referenced(s, x) ? '配装保护' : '')
function planPanel(s, p) {
  const best = p.sets.indexOf(Math.max(...p.sets))
  const n = p.sets[best]
  return (
    `<div class="suit-status"><div><b>${n ? sets[best].name : '套装进度'}</b> <em>${n}/4</em>
  <div class="segments">${[1, 2, 3, 4].map((k) => '<i class="' + (n >= k ? 'lit' : '') + '"></i>').join('')}</div></div>
  ${btn('bag', '背包 ' + s.bag.length + '/' + bagLimit, 'gold')}</div>` +
    '<div class="plans">' +
    plans
      .map((label, i) => {
        const plan = s.loadouts[i],
          count = plan?.filter(Boolean).length
        const active = plan?.every(
          (id, k) => (s.equipped[k]?.uid || null) === id && !!s.equipped[k] === !!id,
        )
        return `<div class="plan ${active ? 'in-use' : ''}"><button data-do="${plan ? 'applyPlan' : 'manage'}:${i}">${label}<small>${plan ? (active ? '使用中' : '切换 · ' + count + ' 件') : '保存当前'}</small></button><button data-do="manage:${i}" aria-label="管理${label}">⋯</button></div>`
      })
      .join('') +
    '</div>'
  )
}
export function manage(s, i) {
  const count = Object.values(s.equipped).filter(Boolean).length
  return (
    title(plans[i]) +
    '<p>记录当前 ' +
    count +
    ' 件装备及空槽。切换时与背包交换，被方案引用的物品会自动获得炼化保护。</p>' +
    btn(
      'savePlan:' + i,
      s.loadouts[i] ? '以当前穿戴覆盖此方案' : '保存当前穿戴',
      'gold wide',
      !count,
    ) +
    (s.loadouts[i] ? btn('clearPlan:' + i, '清除方案，保留装备', 'wide') : '') +
    btn('gear', '返回装备', 'wide')
  )
}
export function bag(s) {
  let grid = ''
  for (let i = 0; i < bagLimit; i++) {
    const x = s.bag[i]
    grid += x
      ? `<button class="card" data-do="piece:${i}">${itemIcon(x.id, x.q)}${gearName(x)}${x.uniqueFx ? '<small class="fx-tag">✦ ' + uniqueEffects[x.uniqueFx][0] + '</small>' : ''}<small>${lockedNote(s, x) || rarities[x.q].name}</small></button>`
      : '<div class="bag-empty">空位</div>'
  }
  return (
    '<p>点击物品可以穿戴、锁定或炼化。穿戴时原装备放回背包。</p><div class="bag-grid">' +
    grid +
    '</div>' +
    group(
      btn('gear', '返回装备'),
      s.pending.length ? btn('compare', '待处理 ' + s.pending.length + ' 件', 'gold') : '',
    )
  )
}
export function piece(s, i) {
  const x = s.bag[i],
    delta = stats(s, x).power - stats(s).power
  return (
    card(
      detail(x) +
        '<p>换装战力 ' +
        (delta > 0 ? '+' : '') +
        fmt(delta) +
        (referenced(s, x) ? ' · 配装保护' : '') +
        '</p>',
    ) +
    group(
      btn('lock:' + i, x.locked ? '解锁' : '锁定'),
      btn('salvage:' + i, '炼化', '', guarded(s, x)),
      btn('wear:' + i, '穿戴', 'gold'),
    ) +
    materials(s) +
    reforgePanel(s, x, 'piece', i) +
    donation(s, x, i) +
    btn('bag', '返回背包', 'wide')
  )
}
export function gear(s) {
  const p = stats(s)
  return (
    planPanel(s, p) +
    group(
      ...['atk', 'hp', 'def'].map(
        (k, i) => `<b>${['攻击', '生命', '防御'][i]} <em>${fmt(p[k])}</em></b>`,
      ),
    ) +
    '<div class="grid stats">' +
    keys.map((k) => kv(traits[k], pct(p[k]))).join('') +
    '</div>' +
    '<div class="grid">' +
    slots
      .map(
        (v, i) =>
          `<button class="card slot-card aura-${Math.floor(s.slotEnhances[i] / 10)}" data-do="slot:${i}">${itemIcon(s.equipped[i]?.id ?? i, s.equipped[i]?.q, !s.equipped[i])}<span><small>${v} +${s.slotEnhances[i]}${s.equipped[i]?.locked ? ' · 锁' : ''}</small>${gearName(s.equipped[i])}${s.equipped[i]?.uniqueFx ? '<small class="fx-tag">✦ ' + uniqueEffects[s.equipped[i].uniqueFx][0] + '</small>' : ''}</span></button>`,
      )
      .join('') +
    '</div>' +
    title('套装效果') +
    sets
      .map((t, i) =>
        card(
          `<b>${t.name} · ${p.sets[i]} 件</b><small class="${p.sets[i] >= 2 ? 'up' : ''}">2 件 · ${t.two}</small><small class="${p.sets[i] >= 4 ? 'up' : ''}">4 件 · ${t.four}</small>`,
        ),
      )
      .join('')
  )
}
export const slotPanel = (s, i) =>
  enhancePanel(s, i) +
  card(detail(s.equipped[i], i)) +
  (s.equipped[i]
    ? group(
        btn('lockEquipped:' + i, s.equipped[i].locked ? '解锁' : '锁定'),
        btn(
          'takeOff:' + i,
          s.bag.length === bagLimit ? '背包已满' : '卸入背包',
          '',
          s.bag.length === bagLimit,
        ),
      )
    : '') +
  btn('gear', '返回装备', 'wide')
export function codex(s) {
  return (
    title('已收集 ' + s.collection.length + ' / 60') +
    `<p>每解锁一件装备，基础属性永久 +0.3%<br>当前加成 <em>+${pct(s.collection.length * 0.003)}</em></p>` +
    sets
      .map((t, i) =>
        card(
          '<b>' +
            t.name +
            '</b><div class="grid">' +
            t.names
              .map(
                (n, j) =>
                  `<small class="collection-item ${s.collection.includes(i * 10 + j) ? 'up' : 'unseen'}">${itemIcon(i * 10 + j)} ${n}</small>`,
              )
              .join('') +
            '</div>',
        ),
      )
      .join('')
  )
}
export function weaponPanel(s) {
  return (
    title('护航 ' + s.escort.length + ' / ' + weaponSlots(s.tier)) +
    `<p>精粹 ${s.essence}　洗炼星核 ${s.cores}　星尘 ${fmt(s.stardust)}<br>护航神器增加试炼初始武器。升星增强威力，洗炼消耗 1 洗炼星核与 80 星尘，随机重置一项增益。</p>` +
    weapons
      .map((w) => {
        const n = s.weapons[w.id],
          inTeam = s.escort.includes(w.id),
          r = s.refines[w.id],
          cost = starCost(n)
        return card(
          row(
            img(w.id, 'thumb') +
              `<div class="grow"><b>${w.name}</b> <em>${stars(n)}</em><small>Lv.5 · ${w.superName}</small><small>${w.desc}</small>${r ? '<em>' + refines[r.type] + (r.type === 1 ? ' -' : ' +') + r.value + '%</em>' : ''}</div>`,
            '',
          ) +
            group(
              btn(
                'star:' + w.id,
                n === 5 ? '已满星' : (n ? '升星' : '解锁') + ' · ' + cost + ' 精粹',
                'gold',
                n === 5 || cost > s.essence,
              ),
              btn('wash:' + w.id, '洗炼', '', !n || s.cores < 1 || s.stardust < 80),
              btn('team:' + w.id, inTeam ? '撤下' : '护航', '', !n),
            ),
          inTeam ? 'selected' : '',
        )
      })
      .join('') +
    title('双武星穹共鸣') +
    pairs
      .map(([a, b, name, desc]) =>
        card(
          name + ' · ' + weapon(a).name + ' + ' + weapon(b).name + '<small>' + desc + '</small>',
        ),
      )
      .join('')
  )
}
export function petPanel(s) {
  return (
    title('出战 ' + s.petTeam.length + ' / ' + petSlots(s.tier)) +
    `<p>开局可出战 1 只，第 3、6 重各加 1 位。重复召唤获得碎片。<br>SR 64% · SSR 28% · UR 8%　星尘 ${fmt(s.stardust)}</p>` +
    group(
      btn('draw:ticket', '星灵券 ×1（' + s.petTickets + '）', 'gold', !s.petTickets),
      btn('draw:dust', '星尘 ×' + drawCost, '', s.stardust < drawCost),
    ) +
    pets
      .map((p) => {
        const n = s.pets[p.id],
          active = s.petTeam.includes(p.id)
        return card(
          row(
            img(p.id, 'thumb') +
              `<div class="grow"><em>${p.rank}</em> <b>${p.name}</b><small>${p.skill}</small><small>${p.aura}</small></div>`,
            '',
          ) +
            group(
              '<em>' + stars(n) + '</em>',
              btn(
                'star:' + p.id,
                !n
                  ? '待召唤'
                  : n === 5
                    ? '已满星'
                    : '升星 ' + s.shards[p.id] + '/' + shardsNeeded[n],
                '',
                !n || n === 5 || s.shards[p.id] < shardsNeeded[n],
              ),
              btn('team:' + p.id, active ? '召回' : '出战', active ? '' : 'gold', !n),
            ),
          active ? 'selected' : '',
        )
      })
      .join('')
  )
}
function stageHead(icon, head, sub) {
  return `<div class="stage-head">${img(icon)}<div><strong>${head}</strong><small>${sub}</small></div></div>`
}
const tactics = (s) =>
  group(
    btn('pilot', s.autoPilot ? '半自动走位' : '手动走位'),
    btn('gear', '装备强化'),
    btn('weapons', '神器升星'),
  ) +
  '<p>拖动或 WASD 移动，星盾冲刺可抵挡 0.45 秒内的攻击，完美弹反令首领易伤 50%。半自动只接管走位。</p>'
export function campaign(s) {
  const n = s.campaignStage,
    r = campaignInfo(Math.min(n, 100))
  const first = Math.floor((r.number - 1) / 10) * 10 + 1
  return (
    stageHead(
      r.void ? 'mob_boss_void' : r.boss ? 'mob_boss' : 'mob_golem',
      n === 101 ? '十域已通关' : r.domain + ' · 第 ' + n + ' 关',
      n === 101
        ? '全部 100 关首通完成'
        : '建议第 ' + r.level + ' 重 · 45 秒内击败守关' + (r.boss ? '首领' : '精英'),
    ) +
    '<div class="route">' +
    Array.from(
      { length: 10 },
      (_, j) =>
        `<span class="${j + first < n ? 'done' : j + first === n ? 'here' : ''}">${j + first}</span>`,
    ).join('') +
    '</div>' +
    (n <= 100
      ? card(
          '首通 · ' +
            gains(
              r.boss
                ? { crystals: 20, tribulationCores: 4, reforgeStones: 3 }
                : { crystals: 8, tribulationCores: 1, reforgeStones: 1 },
            ),
        ) + btn('begin:campaign', '挑战第 ' + n + ' 关', 'wide gold')
      : '') +
    tactics(s) +
    title('星界十域') +
    '<div class="grid">' +
    domains
      .map((d, i) =>
        card(
          kv(d, Math.max(0, Math.min(n - i * 10 - 1, 10)) + '/10'),
          i * 10 === first - 1 ? 'selected' : '',
        ),
      )
      .join('') +
    '</div>'
  )
}
export function tower(s) {
  const r = floorInfo(s.towerFloor)
  return (
    stageHead(
      'ui_tower',
      '第 ' + r.number + ' 层 · ' + r.name,
      (r.boss ? '守塔首领' : '镇魔试炼') + ' · 建议第 ' + Math.min(24, r.level) + ' 重',
    ) +
    card(
      r.desc +
        '<small>' +
        (r.index === 2
          ? r.boss
            ? '同时击败守塔首领'
            : '无需击败守关者'
          : '限时 40 秒，击败守关者') +
        ' · 每 5 层必得渡劫星核和定向星晶</small>',
    ) +
    kv('当前战力', fmt(stats(s).power)) +
    group(...plans.map((p, i) => btn('towerPlan:' + i, s.loadouts[i] ? p : '配置' + p))) +
    btn('begin:tower', '挑战本层', 'wide gold') +
    tactics(s)
  )
}
export function raid(s) {
  return (
    stageHead(
      'mob_boss',
      '深渊星龙王 · 60 秒',
      '今日剩余 ' + s.raidLeft + ' / 2 · 历史最高 ' + fmt(s.raidBest),
    ) +
    '<p>每 15 秒出现增幅晶石，击碎后 8 秒内全伤 +60%。入场即扣次数，提前退出不发奖励。</p>' +
    btn('begin:raid', s.raidLeft ? '开始讨伐' : '今日次数已用完', 'wide gold', !s.raidLeft) +
    tactics(s) +
    title('历史最高伤害榜') +
    (s.raidHistory
      .map((r, i) => kv(i + 1 + ' · ' + r.date, grades[rank(r.damage)] + '　' + fmt(r.damage)))
      .join('') || '<p>完成讨伐后记录前十名成绩</p>') +
    title('评级奖励') +
    grades
      .map((name, i) =>
        card(kv(name, fmt(thresholds[i]) + ' 伤害') + gains(raidReward(thresholds[i]))),
      )
      .join('')
  )
}
export function domainPanel(s) {
  return (
    '<p>沿用星渊速通规则。击败 3 分钟登场的龙王后，额外获得 1 枚对应套装星晶。</p>' +
    sets
      .map((set, i) =>
        card(
          row(
            itemIcon(i * 10) +
              `<div class="grow"><b>${set.name}</b><small>${targetNames[i]} ×${s.targetedCrystals[i]} · 已通关 ${s.targetWins[i]} 次</small></div>`,
            btn('begin:target' + i, '出战', 'gold'),
          ),
        ),
      )
      .join('') +
    btn('furnace', '定向锻造', 'wide')
  )
}
function journeys(s) {
  const buttons = [
    [
      'campaign',
      'mob_boss_void',
      '星界主线',
      s.campaignStage > 100 ? '已通关' : '第 ' + s.campaignStage + ' 关',
    ],
    ['tower', 'ui_tower', '镇魔塔', '第 ' + s.towerFloor + ' 层'],
    ['raid', 'mob_boss', '深渊讨伐', s.raidLeft + ' / 2 次'],
    ['domains', 'ui_gem', '定向星域', '六大套装'],
  ]
  return (
    '<div class="journeys">' +
    buttons
      .map(
        ([op, art, title, info]) =>
          `<button data-do="${op}">${img(art)}<b>${title}</b><small>${info}</small></button>`,
      )
      .join('') +
    '</div>'
  )
}
export function lobby(s) {
  const p = carry(s)
  return (
    '<div class="lobby">' +
    journeys(s) +
    '<p class="pursue-help">✦ 拖动走位，点敌人追击（E）。双环合拢时可打断预警，连续完美三次触发星爆。</p>' +
    title('星渊试炼') +
    `<p>攻击 ×${p.mult.toFixed(2)}　生命 ${fmt(p.hp)}　继承 60% 流派词条</p><div class="modes">` +
    ['rush', 'endless', 'daily']
      .map((id, i) => {
        const b = s.rogueBest[id]
        return `<button data-do="begin:${id}" class="mode">${img(['mob_boss', 'mob_eye', 'mob_bat'][i])}<div><strong>${modes[id]}</strong><small>${
          [
            '90 秒精英潮 · 3 分钟龙王降临',
            '无限波次 · 挑战最高纪录',
            dailyMods()
              .map((n) => modifiers[n])
              .join(' · '),
          ][i]
        }</small><small>最佳　${b.lv ? 'Lv.' + b.lv + ' · ' + b.kills + ' 击杀 · ' + b.scale + '×' : '暂无记录'}</small></div><em>出战 〉</em></button>`
      })
      .join('') +
    '</div><p>拖动 / WASD 移动 · Shift 星盾弹反 · 空格觉醒。<br>每 40 秒触发事件 · 满级搭档神器触发共鸣</p></div>'
  )
}
export function choices(g) {
  return (
    title('Lv.' + g.lv + ' · ' + tiers[g.tier - 1].name) +
    g.choices
      .map((id, i) => {
        const n = (g.levels[id] || 0) + 1,
          w = weapon(id),
          pair = resonance({ ...g.levels, [id]: n }, id)
        const blessing = blessings[id]
        if (blessing)
          return `<button class="choice card mystic" data-do="pick:${i}">${img(blessing[2], 'thumb')}<div class="grow"><em>✦ 秘法祝福</em> <b>${blessing[0]}</b><small>${blessing[1]}</small></div></button>`
        return `<button class="choice card" data-do="pick:${i}">${img(w ? id : { power: 'ui_sword', vital: 'ui_armor', haste: 'ui_dust', magnet: 'ui_gem' }[id], 'thumb')}<div class="grow"><b>${skillName(id, n)}</b> <em>${n === 5 && w ? '超武 ' : ''}Lv.${n}</em><small>${w ? w.desc : passiveDesc[id]}</small>${pair ? '<em>共鸣 · ' + pair[2] + '</em>' : ''}</div></button>`
      })
      .join('')
  )
}
export function chest(g) {
  const box = g.chest
  return (
    '<div class="reels">' +
    [0, 1, 2]
      .map(
        (i) =>
          `<span>${img(weapon(box.list[i]?.id) ? box.list[i].id : box.list[i] ? 'ui_dust' : 'ui_gem')}</span>`,
      )
      .join('') +
    '</div><div class="prizes">' +
    box.list.map((x) => title(x.name)).join('') +
    title('星晶 +' + box.bonus) +
    '</div>' +
    btn('closeChest', '收下奖励', 'gold wide', true)
  )
}
export function summary(g, gain) {
  const pursuit = g.pursuit.count
    ? `<p>追击 ${g.pursuit.count} 次　完美 ${g.pursuit.perfect} 次　最高 ${g.pursuit.best} 连</p>`
    : ''
  const extra =
    g.won && g.target >= 0
      ? '<p class="unique">' + targetNames[g.target] + ' +1 · 可在聚星炉使用</p>'
      : ''
  if (g.adventure) {
    const retry =
      g.mode === 'raid' ? g.s.raidLeft > 0 : g.mode !== 'campaign' || g.s.campaignStage <= 100
    return (
      pursuit +
      stageHead(
        g.raid ? 'mob_boss' : g.mode === 'tower' ? 'ui_tower' : 'mob_boss_void',
        g.raid
          ? '伤害 ' +
              fmt(Math.floor(g.totalDamage)) +
              (g.won ? ' · ' + grades[rank(g.totalDamage)] : '')
          : modes[g.mode] + ' · ' + g.round.number,
        clock(g.elapsed) + ' · ' + g.kills + ' 击杀',
      ) +
      (g.won
        ? card(gains(gain)) + extra
        : g.raid
          ? '<p>讨伐已放弃</p>'
          : '<p>试试切换套装、强化槽位或升星神器，再来挑战。</p>') +
      group(
        btn('return', '返回'),
        btn('revisit', '战前准备'),
        retry ? btn('begin:' + g.mode, g.raid || !g.won ? '再次挑战' : '继续前进', 'gold') : '',
      )
    )
  }

  return (
    pursuit +
    (g.duel
      ? img(g.won ? artKey(g.s.tier) : 'hero_hurt', 'feature') +
        title(g.won ? tiers[g.s.tier - 1].name : '修为已保留') +
        (g.won
          ? '<p>' + tiers[g.s.tier - 1].reward + '</p>'
          : '<p>强化装备和护航神器，再次挑战龙王。</p>')
      : card(
          kv('存活时间', clock(g.elapsed)) +
            kv('等级 / 体型', 'Lv.' + g.lv + ' · ' + g.scale.toFixed(2) + '×') +
            kv('击杀 / 龙王', g.kills + ' / ' + g.bossKills) +
            kv('最高连杀', g.bestStreak),
        ) +
        '<p>' +
        gains(gain) +
        '</p><p>已含宝箱与战场拾取</p>' +
        extra) +
    group(btn('return', '返回', 'gold'), g.duel && g.won ? '' : btn('begin:' + g.mode, '再战一次'))
  )
}
