import { bindRhythm } from './rhythm.js'
import { makeVoyage } from './voyageView.js'
import { companions } from './starlink.js'
import { bindForge } from './temper.js'
import { forgeFx, toggleMotion, motionTitle, quiet } from './feel.js'
import { createTutorial } from './tutorial.js'
import { reserveRaid } from './campaign.js'
import { currentGoal, claimGoal } from './data/story.js'
import * as inv from './inventory.js'
import {
  persistProfile,
  downloadBackup,
  backupFile,
  canShareBackup,
  backupTime,
  markBackup,
  forgetSession,
  checkpoints,
  names,
} from './accounts.js'
import { initGate, showGate, phoneHelp } from './entry.js'
import { tiers } from './data/tiers.js'
import { slots, stats, rarities } from './data/items.js'
import { weapons, resonance } from './data/weapons.js'
import {
  fresh,
  accrue,
  persist,
  encode,
  decode,
  claim,
  dateKey,
  checkDay,
  SAVE_KEY,
} from './save.js'
import { APP_VERSION } from './version.js'
import { play, mute, unlock, theme } from './audio.js'
import { Game, settle, modes } from './roguelike.js'
import * as cult from './cultivation.js'
import * as ui from './panels.js'
import { renderGame, hud } from './battleView.js'
import { patrol, loadImages, artKey } from './art.js'
const $ = (id) => document.getElementById(id)
const action = (name) => document.querySelector('[data-do="' + name + '"]')
const { btn, img, group, fmt } = ui
let session = null,
  active = false,
  s = fresh(),
  game,
  view = 'home',
  dialog = '',
  locked = false,
  busy = false,
  toastTimer,
  joy,
  autoTimer
let historyStates = [],
  conflict = false,
  guestBase = null,
  tutorial = null
const OFFLINE_POPUP_MIN = 60
let drawPatrol = patrol($('patrol'), s, () => update())
const held = new Set()
const expedition = makeVoyage({
  state: () => s,
  commit,
  onTrace: () => tutorial.note('link'),
  open,
  close,
  notify,
  canPlay: () => active && !conflict && !dialog && view === 'voyage',
  depart(on) {
    $('app').classList.toggle('sailing', on)
    $('voyage').hidden = !on
    switchView(on ? 'voyage' : 'home')
    $('toast').classList.remove('show')
  },
})
const duet = bindRhythm(
  $('duet'),
  () => s,
  () =>
    active &&
    !dialog &&
    !game &&
    !conflict &&
    !busy &&
    view === 'home' &&
    !document.hidden &&
    !forgeInput.held(),
  commit,
  (chain) => {
    tutorial.note('duet')
    drawPatrol.pulse?.(chain)
  },
  () => tutorial?.sync(),
)
const forgeInput = bindForge(
  action('hit'),
  $('timing'),
  () =>
    active &&
    !dialog &&
    !game &&
    !busy &&
    !conflict &&
    !s.auto &&
    view === 'home' &&
    s.crystals > 0 &&
    !s.pending.length,
  (perfect) => smash(1, perfect),
)
tutorial = createTutorial({
  state: () => s,
  commit,
  open,
  close,
  notify,
  home: () => switchView('home'),
  canShow: () =>
    active &&
    !conflict &&
    !game &&
    !busy &&
    view === 'home' &&
    !dialog &&
    !document.hidden &&
    $('welcome').hidden &&
    !$('phoneDialog').open &&
    !forgeInput.held(),
})
const soundIcon = () =>
  `<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="${s.muted ? 'm17 10 5 5m0-5-5 5' : 'M16 8q4 4 0 8m3-11q7 7 0 14'}"/></svg>`
function notify(str) {
  clearTimeout(toastTimer)
  $('toast').textContent = str
  $('toast').classList.add('show')
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2100)
}
function stopStalePage() {
  if (!active || conflict) return
  conflict = true
  s.auto = false
  pause()
  const account = !!session
  open(
    'unsaved',
    account ? '该账号已在其他页面更新' : '游客进度已在其他页面更新',
    '<p>已暂停本页，避免覆盖较新的进度。你可以先复制本页存档码，再' +
      (account ? '重新登录' : '返回登录页继续') +
      '。</p><textarea id="code" aria-label="存档码" readonly></textarea>' +
      group(btn('export', '复制本页进度'), btn('leaveUnsaved', '返回登录', 'gold')),
    true,
  )
}
window.addEventListener('storage', (e) => {
  if (!active || conflict) return
  if (session) {
    if (
      (e.key === session.id || e.key === null) &&
      localStorage.getItem(session.id) !== session.previous
    )
      stopStalePage()
  } else if (e.key === SAVE_KEY || e.key === null) {
    if (localStorage.getItem(SAVE_KEY) !== guestBase) stopStalePage()
  }
})
function save() {
  if (!active || conflict) return false
  let ok = false
  try {
    if (session) {
      persistProfile(session, s)
      ok = true
    } else {
      if (localStorage.getItem(SAVE_KEY) !== guestBase) {
        queueMicrotask(stopStalePage)
        return false
      }
      ok = persist(s)
      if (ok) guestBase = localStorage.getItem(SAVE_KEY)
    }
  } catch (e) {
    if (session && e.name === 'Error' && e.message.startsWith('此账号'))
      queueMicrotask(stopStalePage)
    if ($('lamp').dataset.failed !== 'yes')
      notify(e.name === 'Error' ? e.message : '未能写入存档，请导出存档码。')
  }
  $('lamp').dataset.failed = ok ? 'no' : 'yes'
  $('lamp').style.background = ok ? '' : '#ff6f84'
  $('saveText').textContent = ok ? '已保存' : '保存失败'
  return ok
}
function update() {
  checkDay(s)
  const p = stats(s),
    next = tiers[s.tier]
  $('who').textContent = session?.name || '游客'
  const face = 'assets/' + artKey(s.tier) + '.webp'
  if ($('face').getAttribute('src') !== face) $('face').src = face
  const goal = currentGoal(s)
  $('story').classList.toggle('ready', !!goal?.ready)
  $('story').querySelector('span').textContent = goal ? goal.name : '星途圆满 · 全部达成'
  $('story').querySelector('em').textContent = goal
    ? goal.ready
      ? '领取奖励'
      : goal.count + '/' + goal.n + '  〉'
    : '✦'
  $('story').disabled = !goal
  $('realm').textContent = tiers[s.tier - 1].name
  $('realm').title = '第 ' + s.tier + ' 重 · ' + (tiers[s.tier - 1].alias || tiers[s.tier - 1].name)
  $('power').textContent = fmt(p.power)
  for (const id of ['crystals', 'stardust', 'petTickets']) {
    $(id).textContent = s[id] >= 100000 ? (s[id] / 10000).toFixed(1) + '万' : fmt(s[id])
    $(id).parentNode.title = ui.currencies[id] + ' ' + fmt(s[id])
  }
  const amount = (n) => (n >= 1e5 && innerWidth < 430 ? +(n / 10000).toFixed(1) + '万' : fmt(n))
  $('exp').textContent = next ? amount(s.exp) + ' / ' + amount(next.exp) : '已圆满'
  $('exp').title = next ? fmt(s.exp) + ' / ' + fmt(next.exp) : '已圆满'
  $('fill').style.width = (next ? Math.min(100, (100 * s.exp) / next.exp) : 100) + '%'
  $('promote').classList.toggle('ready', cult.canPromote(s))
  $('promote').textContent = next ? (next.cores ? '渡劫突破' : '境界突破') : '太初之境'
  $('forgeLv').textContent = 'Lv.' + s.forgeLv
  $('tenCount').textContent = '×' + cult.batchSize(s)
  $('batchLabel').textContent = s.tier < 4 ? '五连快速' : '十连极速'
  $('tenHint').textContent = s.auto ? '停止自动' : '筛选设置'
  $('hitLabel').textContent = s.pending.length ? '查看装备' : '敲碎星晶'
  const v = s.voyage
  $('linkLabel').textContent = v.run ? '继续远征' : '星链远征'
  $('linkCopy').textContent = v.run
    ? '第 ' + (v.run.wave + 1) + ' 战 · 进度已保存'
    : !v.wins
      ? '连星出击 · 三战凯旋'
      : v.bonus < 3
        ? '今日加成 ' + (3 - v.bonus) + ' / 3'
        : '连星出击 · 培养羁绊'
  const portrait = 'assets/' + companions[v.pet].art + '.webp'
  if ($('guideArt').getAttribute('src') !== portrait) $('guideArt').src = portrait
  $('sound').innerHTML = soundIcon()
  mute(s.muted)
  theme(active && s.music)
  for (const [key, val] of Object.entries({
    sign: s.daily.sign !== dateKey(),
    offline: s.offline.exp || s.offline.crystals || s.offline.stardust,
    bounty: ui.tasks(s, true).some((x) => x.can),
    achievements: ui.tasks(s, false).some((x) => x.can),
  }))
    action(key).classList.toggle('dot', !!val)
  tutorial?.sync()
}
function commit() {
  update()
  save()
}
function open(id, title, body, block = false) {
  duet.cancel()
  const prev = dialog === id ? $('modal').querySelector('.body')?.scrollTop : 0
  dialog = id
  locked = block
  $('veil').hidden = false
  $('app').inert = true
  $('modal').innerHTML =
    `<div class="head"><h2 id="title">${title}</h2>${block ? '' : '<button data-do="close" aria-label="关闭">×</button>'}</div><div class="body">${body}</div>`
  $('modal').querySelector('.body').scrollTop = prev || 0
  tutorial?.sync()
}
function close() {
  $('veil').hidden = true
  $('app').inert = false
  $('modal').replaceChildren()
  dialog = ''
  locked = false
  tutorial?.sync()
}
function replace(data) {
  duet.cancel()
  tutorial?.reset()
  s = data
  drawPatrol = patrol($('patrol'), s, update)
  s.auto = false
  clearTimeout(autoTimer)
  commit()
  close()
  switchView('home')
  if (s.offline.exp) panel('offline')
  else if (s.pending.length) panel('compare')
}
function backupStatusText() {
  if (!session) return '游客进度未加密；注册本机账号后可导出加密备份。'
  const at = backupTime(session)
  if (!at) return '尚未导出账号备份；清除浏览器数据会丢失进度。'
  const old = Date.now() - at > 7 * 86400000
  return (
    '上次导出备份：' +
    new Date(at).toLocaleString('zh-CN', { hour12: false }) +
    (old ? ' · 已超过 7 天，建议重新导出' : '')
  )
}
function refreshBackupStatus() {
  const node = $('backupStatus')
  if (node) node.textContent = backupStatusText()
}
function settings() {
  return (
    '<div class="account-box"><div class="account-bar"><div><small>当前账号</small><b id="profileLabel"></b></div>' +
    btn('switchAccount', session ? '退出并切换' : '登录 / 注册') +
    '</div>' +
    group(
      btn('phone', '手机安装与备份'),
      session ? btn('backup', '导出账号备份') : '',
      session && canShareBackup() ? btn('shareBackup', '分享备份') : '',
    ) +
    (session ? btn('history', '查看历史存档', 'wide') : '') +
    '<small id="mirrorStatus"></small><small id="backupStatus"></small><small>' +
    (session
      ? '备份含当前进度和账号；换设备或添加到主屏幕后，在登录页导入，使用原密码解锁。'
      : '本机游客进度会保留，注册时可复制到新账号。') +
    '</small></div>' +
    group(
      btn('tutorial', '新手手册 · 选择练习'),
      btn('motion', motionTitle(), '', matchMedia('(prefers-reduced-motion: reduce)').matches),
    ) +
    group(
      btn('sound', s.muted ? '开启声音' : '关闭声音'),
      btn('music', s.music ? '关闭配乐' : '开启配乐'),
      btn('wallet', '资源详情'),
    ) +
    '<p>每 5 秒自动保存。清除浏览器数据会删除进度。存档码只含游戏进度，未加密，请自行保管。</p>' +
    '<textarea id="code" aria-label="存档码" rows="3" placeholder="在这里粘贴 Base64 存档码"></textarea>' +
    group(btn('export', '复制存档码', 'gold'), btn('import', '导入存档码')) +
    '<p>iPhone 请用 Safari 通过 HTTPS 打开，点「手机安装与备份」或「分享 → 添加到主屏幕」。首次联网缓存完成后即可离线游玩；安装前先导出备份。</p>' +
    '<small id="cacheState">离线缓存检查中</small><small id="versionLabel"></small>' +
    btn('reset', '重置存档', 'danger wide')
  )
}
function panel(id, arg) {
  const views = {
    campaign: ['星界主线', ui.campaign],
    tower: ['无尽镇魔塔', ui.tower],
    raid: ['每日深渊讨伐', ui.raid],
    domains: ['定向套装星域', ui.domainPanel],
    wallet: ['资源详情', ui.wallet],
    offline: ['巡游收益', ui.offline],
    tiers: ['境界之路', ui.realms],
    break: [tiers[s.tier]?.cores ? '渡劫突破' : '境界突破', ui.duelPanel],
    gear: ['我的装备', ui.gear],
    bag: ['暂存背包 · ' + s.bag.length + '/12', ui.bag],
    piece: ['背包装备', (x) => ui.piece(x, arg)],
    manage: ['配装方案', (x) => ui.manage(x, arg)],
    weapons: ['本命神器', ui.weaponPanel],
    pets: ['星灵伙伴', ui.petPanel],
    furnace: ['聚星炉', ui.furnace],
    ten: ['自动锻造', ui.autoPanel],
    codex: ['星界图鉴', ui.codex],
    achievements: ['累计成就', (x) => ui.taskPanel(x, false)],
    bounty: ['每日悬赏', (x) => ui.taskPanel(x, true)],
    settings: ['游戏设置', settings],
    slot: [slots[arg], (x) => ui.slotPanel(x, arg)],
    sign: [
      '每日签到',
      (x) =>
        img('ui_gift', 'feature') +
        '<p>每天赠送 12 星晶、180 星尘和 1 张星灵券</p>' +
        btn(
          'signNow',
          x.daily.sign === dateKey() ? '今日已签到' : '领取奖励',
          'gold wide',
          x.daily.sign === dateKey(),
        ),
    ],
    compare: ['装备对比 · ' + s.pending.length + ' 件待处理', ui.comparison],
  }
  if (!views[id]) return false
  if (!game && !dialog) $('toast').classList.remove('show')
  const [name, render] = views[id]
  open(id, name, render(s))
  if (id === 'settings') {
    $('profileLabel').textContent = session?.name || '游客'
    if (session) {
      const node = $('mirrorStatus')
      const time = new Date(s.lastSavedAt).toLocaleTimeString('zh-CN', { hour12: false })
      session.mirroring.then((ok) => {
        node.textContent =
          '本机保存于 ' + time + (ok ? ' · 加密副本已写入' : ' · 无法写入副本，请导出备份')
      })
    }
    $('cacheState').textContent = navigator.serviceWorker?.controller
      ? '离线缓存已就绪'
      : 'serviceWorker' in navigator
        ? '等待离线缓存完成'
        : '当前地址不支持离线缓存'
    navigator.serviceWorker?.ready.then(() => {
      if ($('cacheState')) $('cacheState').textContent = '离线缓存已就绪'
    })
    $('versionLabel').textContent = '版本 v' + APP_VERSION + ' · 存档格式 1'
    refreshBackupStatus()
  }
  return true
}
function switchView(id) {
  if (game || busy) return
  forgeInput.cancel()
  duet.cancel()
  view = id
  $('home').hidden = id !== 'home'
  $('abyss').hidden = id !== 'abyss'
  for (const key of ['home', 'abyss']) action(key).classList.toggle('active', key === id)
  if (id === 'abyss') {
    checkDay(s)
    $('abyss').innerHTML = ui.lobby(s)
    s.auto = false
    commit()
  }
  tutorial?.sync()
}
function scheduleAuto() {
  clearTimeout(autoTimer)
  if (!s.auto) return
  if (s.crystals < cult.batchSize(s)) {
    s.auto = false
    commit()
    notify('星晶不足，已停止自动锻造')
    return
  }
  autoTimer = setTimeout(() => {
    if (!s.auto) return
    if (document.hidden || dialog || busy || game || conflict || forgeInput.held()) {
      scheduleAuto()
      return
    }
    smash(cult.batchSize(s))
  }, 1500)
}
function smash(n, perfect = false) {
  if (busy) return
  if (s.pending.length) {
    panel('compare')
    return
  }
  const q = cult.forge(s, n, -1, perfect)
  if (q === undefined) {
    notify('星晶不足，试炼可获得星晶')
    return
  }
  busy = true
  tutorial.note('forge')
  if (perfect) {
    notify('完美精锻 · 传说以下升一品')
    play('star')
  }
  commit()
  play('hit')
  const shard = action('hit')
  shard.style.setProperty('--beam', rarities[q].color)
  forgeFx(shard, rarities[q].color, perfect)
  shard.classList.add('strike')
  setTimeout(() => {
    shard.classList.remove('strike')
    busy = false
    if (conflict) return
    if (s.pending.length) {
      play('loot')
      panel('compare')
    } else notify(n + ' 件装备已自动炼化')
    scheduleAuto()
  }, 240)
}
function resetInput() {
  held.clear()
  joy = null
  if (game) game.move = { x: 0, y: 0 }
}
function begin(mode) {
  if (!Object.prototype.hasOwnProperty.call(modes, mode) || (game && game.state !== 'over')) return
  if (mode === 'duel' && (!tiers[s.tier]?.cores || !cult.canPromote(s))) return
  if (mode === 'campaign' && s.campaignStage > 100) return
  if (mode === 'raid' && !reserveRaid(s)) {
    notify('今日讨伐次数已用完')
    return
  }
  s.auto = false
  commit()
  close()
  resetInput()
  game = new Game(s, mode)
  tutorial.sync()
  $('pilot').hidden = !game.adventure
  $('pilot').textContent = s.autoPilot ? '半自动' : '手动'
  $('app').classList.add('fighting')
  $('battle').hidden = false
  $('home').hidden = $('abyss').hidden = true
  $('hud').innerHTML = hud(game)
  play('skill')
  notify(
    mode === 'rush'
      ? '双环合拢时点追击 · 破印获 5 秒狂热'
      : '拖动走位 · 双环合拢时点敌人或按 E 追击',
  )
}
function leave() {
  resetInput()
  game = null
  close()
  $('battle').hidden = true
  $('toast').classList.remove('show')
  $('app').classList.remove('fighting')
  switchView(view)
  if (s.offline.exp) panel('offline')
}
function pause() {
  if (!game || game.state !== 'playing') return
  game.state = 'pause'
  resetInput()
  open(
    'pause',
    '已暂停',
    '<p>' +
      modes[game.mode] +
      ' · ' +
      Math.floor(game.elapsed) +
      ' 秒</p>' +
      group(btn('resume', '继续战斗', 'gold'), btn('quit', game.fixed ? '放弃挑战' : '结束并结算')),
    true,
  )
}
function gameDialog() {
  const g = game
  if (!g || dialog || g.state === 'playing') return
  resetInput()
  if (g.state === 'choice') open('choice', '选择强化', ui.choices(g), true)
  if (g.state === 'chest') {
    open('chest', g.chest.boss ? '豪华星界宝箱' : '星界宝箱', ui.chest(g), true)
    const reels = [...document.querySelectorAll('.reels span')]
    let count = 0
    const roll = setInterval(() => {
      if (dialog !== 'chest' || game !== g) {
        clearInterval(roll)
        return
      }
      count++
      reels.forEach((reel, i) => {
        if (count < 8 + i * 4)
          reel.style.backgroundImage = 'url(assets/' + weapons[(i + count) % 10].id + '.webp)'
        else {
          reel.style.backgroundImage = ''
          reel.classList.add('done')
        }
      })
      if (count === 16) {
        clearInterval(roll)
        action('closeChest').disabled = false
        play('loot')
      }
    }, 70)
  }
  if (g.state === 'over') {
    if (g.duel && g.won) cult.promote(s, g)
    const gain = settle(s, g)
    commit()
    play(g.won ? 'star' : 'loot')
    open(
      'result',
      g.adventure
        ? g.raid
          ? '讨伐结算'
          : g.won
            ? '挑战成功'
            : '挑战未成'
        : g.duel
          ? g.won
            ? '渡劫成功'
            : '渡劫未成'
          : g.won
            ? '试炼通关'
            : '试炼结算',
      ui.summary(g, gain),
      true,
    )
  }
}
async function handle(key) {
  const [op, a, b, c] = key.split(':')
  if (busy || !active) return
  if (conflict && !['leaveUnsaved', 'export'].includes(op)) return
  checkDay(s)
  if (op.startsWith('link') && !game && !conflict) {
    expedition.command(op, a)
    return
  }
  if (op === 'music') {
    s.music = !s.music
    if (s.music) {
      s.muted = false
      mute(false)
      unlock()
    }
    commit()
    panel('settings')
    return
  }
  if (op === 'sound') {
    s.muted = !s.muted
    commit()
    if (!s.muted) unlock()
    if (dialog === 'settings') panel('settings')
    return
  }
  if (op === 'close') {
    if (!locked) close()
    return
  }
  if (op === 'begin') {
    begin(a)
    return
  }
  if (game && !conflict) {
    if (op === 'pilot' && game.adventure && game.state === 'playing') {
      s.autoPilot = game.autoPilot = !game.autoPilot
      $('pilot').textContent = s.autoPilot ? '半自动' : '手动'
      commit()
    }
    if (op === 'revisit') {
      const mode = game.mode
      leave()
      panel(mode)
      return
    }
    if (op === 'pause') pause()
    if (op === 'resume') {
      game.state = 'playing'
      close()
    }
    if (op === 'pick') {
      game.choose(+a)
      close()
    }
    if (op === 'quit') {
      game.finish()
      close()
      gameDialog()
    }
    if (op === 'return') leave()
    if (op === 'closeChest') {
      game.closeChest()
      close()
      gameDialog()
    }
    return
  }
  if (op === 'home' || op === 'abyss') {
    switchView(op)
    return
  }
  if (op === 'ten' && s.auto) {
    s.auto = false
    commit()
    notify('已停止自动锻造')
    return
  }
  if (op === 'switchAccount') {
    if (!save()) {
      open(
        'unsaved',
        '保存失败',
        '<p>此页进度可能与其他页面冲突或存储空间不足，请先返回导出存档码。</p>' +
          group(btn('settings', '返回设置'), btn('leaveUnsaved', '放弃本页修改', 'danger')),
      )
      return
    }
    logout()
    return
  }
  if (op === 'leaveUnsaved' && dialog === 'unsaved') {
    game = null
    $('battle').hidden = true
    $('app').classList.remove('fighting')
    logout()
    return
  }
  if (op === 'motion') {
    toggleMotion()
    return panel('settings')
  }
  if (op === 'dismissGuide') return tutorial.skip()
  if (op === 'tutorial') return tutorial.handbook()
  if (op === 'coach') return tutorial.train(Number(a))
  if (op === 'phone') {
    phoneHelp()
    return
  }
  if (op === 'backup' && session) {
    if (save()) {
      downloadBackup(session)
      markBackup(session)
      refreshBackupStatus()
      notify('已导出账号备份')
    } else notify('未能保存最新进度，请复制存档码。')
    return
  }
  if (op === 'shareBackup' && session) {
    if (!save()) {
      notify('未能保存最新进度，请复制存档码。')
      return
    }
    try {
      await navigator.share({
        files: [backupFile(session)],
        title: '小龙娘账号备份',
        text: '小龙娘本机账号备份，导入时使用原密码解锁。',
      })
      markBackup(session)
      refreshBackupStatus()
      notify('备份已分享')
    } catch (e) {
      if (e?.name !== 'AbortError') {
        downloadBackup(session)
        markBackup(session)
        refreshBackupStatus()
        notify('系统分享不可用，已改为下载备份')
      }
    }
    return
  }
  if (panel(op, a)) return
  switch (op) {
    case 'ascend':
      if (cult.promote(s)) {
        play('star')
        open(
          'promoted',
          '晋升成功',
          img(artKey(s.tier), 'feature') +
            '<h3>' +
            tiers[s.tier - 1].name +
            '</h3><p>' +
            tiers[s.tier - 1].reward +
            '</p>' +
            btn('break', '下一境界', 'wide gold'),
        )
      }
      break
    case 'pilot':
      s.autoPilot = !s.autoPilot
      panel(dialog)
      break
    case 'towerPlan':
      if (!s.loadouts[a]) {
        panel('manage', a)
        return
      }
      notify(inv.applyPlan(s, +a) || '已切换 · ' + inv.plans[a])
      panel('tower')
      break
    case 'enhance':
      if (inv.enhance(s, +a)) play('star')
      panel('slot', a)
      break
    case 'reforge':
      if (inv.reforge(s, a === 'piece' ? s.bag[b] : s.equipped[b])) {
        notify('已重铸至第 ' + s.tier + ' 重')
        play('star')
      }
      panel(a, b)
      break
    case 'extract':
      open('extract', '词条萃取', ui.extract(s, +a, b))
      return
    case 'transfer':
      if (dialog === 'extract' && inv.transfer(s, +a, b, c)) {
        notify('已将词条写入穿戴装备')
        play('star')
        panel('gear')
      }
      break
    case 'targetForge':
      if (cult.forge(s, 1, +a) !== undefined) {
        play('loot')
        panel('compare')
      }
      break
    case 'signNow':
      if (s.daily.sign !== dateKey()) {
        s.daily.sign = dateKey()
        s.crystals += 12
        s.petTickets++
        s.stardust += 180
        play('star')
        close()
        notify('签到奖励已领取')
      }
      break
    case 'collect':
      claim(s)
      play('loot')
      close()
      if (s.pending.length) panel('compare')
      break
    case 'hit':
      smash(1)
      return
    case 'batch':
      close()
      smash(cult.batchSize(s))
      return
    case 'auto':
      s.auto = true
      close()
      smash(cult.batchSize(s))
      break
    case 'story': {
      const goal = currentGoal(s)
      if (!goal) return
      if (!goal.ready) {
        if (goal.to === 'abyss') switchView('abyss')
        else panel(goal.to)
        return
      }
      claimGoal(s)
      play('star')
      notify('主线达成 · ' + ui.currencies[goal.currency] + ' +' + goal.reward)
      break
    }
    case 'wear':
      inv.fromBag(s, +a)
      panel('gear')
      break
    case 'lock':
      s.bag[a].locked = !s.bag[a].locked
      panel('piece', a)
      break
    case 'lockEquipped':
      s.equipped[a].locked = !s.equipped[a].locked
      panel('slot', a)
      break
    case 'takeOff':
      inv.takeOff(s, +a)
      panel('gear')
      break
    case 'salvage':
      if (!inv.guarded(s, s.bag[a]))
        open(
          'salvage',
          '确认炼化',
          '<p>炼化后无法找回这件装备。</p>' +
            group(btn('piece:' + a, '取消'), btn('salvageNow:' + a, '确认炼化', 'danger')),
        )
      return
    case 'salvageNow':
      if (dialog === 'salvage') {
        const gain = cult.recycleBag(s, +a)
        if (gain)
          notify(
            '修为 +' + gain.exp + ' · 星尘 +' + gain.stardust + ' · 精华 +' + gain.forgeEssence,
          )
        panel('bag')
      }
      break
    case 'applyPlan': {
      const msg = inv.applyPlan(s, +a)
      notify(msg || '已切换 · ' + inv.plans[a])
      panel('gear')
      break
    }
    case 'savePlan':
      if (inv.savePlan(s, +a)) notify('已保存 · ' + inv.plans[a])
      panel('gear')
      break
    case 'clearPlan':
      s.loadouts[a] = null
      panel('gear')
      break
    case 'stash':
    case 'equip':
    case 'recycle': {
      let gain
      if (op === 'stash') {
        if (!inv.putAway(s)) return
        notify('已存入背包 · ' + s.bag.length + '/12')
      } else gain = cult.decide(s, op === 'equip')
      if (gain === false) {
        notify('原装备受保护，请先清理背包')
        return
      }
      if (gain)
        notify(
          '炼化获得 ' +
            gain.exp +
            ' 修为 · ' +
            gain.stardust +
            ' 星尘 · 精华 +' +
            gain.forgeEssence,
        )
      play('loot')
      if (s.pending.length) panel('compare')
      else close()
      scheduleAuto()
      break
    }
    case 'forgeUp':
      if (cult.upgradeForge(s)) play('star')
      panel('furnace')
      break
    case 'star':
    case 'wash':
    case 'team': {
      if (op === 'team') {
        const message = cult.toggle(s, a)
        if (message) notify(message)
      } else if (cult[op](s, a)) play('star')
      panel(a.startsWith('wp_') ? 'weapons' : 'pets')
      break
    }
    case 'draw': {
      const p = cult.summon(s, a === 'ticket')
      if (p) {
        play('star')
        open(
          'draw',
          '星灵降临',
          img(p.id, 'feature') +
            '<h3>' +
            p.rank +
            ' · ' +
            p.name +
            '</h3><p>' +
            p.skill +
            '<br>' +
            p.aura +
            '</p>' +
            btn('pets', '返回星灵', 'gold wide'),
        )
      }
      break
    }
    case 'claimTask': {
      const d = !!Number(a),
        task = ui.tasks(s, d)[+b]
      if (task?.can) {
        for (const [k, v] of Object.entries(task.reward)) s[k] += v
        ;(d ? s.daily.claimed : s.achievements).push(+b)
        play('loot')
        panel(d ? 'bounty' : 'achievements')
      }
      break
    }
    case 'history': {
      if (!session) return
      const account = session,
        list = await checkpoints(account)
      if (account !== session || dialog !== 'settings') return
      historyStates = list
      open(
        'history',
        '历史存档 · ' + session.name,
        '<p>仅显示本账号的本机加密快照。恢复前会保留当前进度。</p>' +
          (list
            .map(
              (state, i) =>
                `<button class="card snapshot" data-do="restoreState:${i}"><b>${new Date(state.lastSavedAt).toLocaleString('zh-CN', { hour12: false })}</b><small>第 ${state.tier} 重 · 聚星炉 Lv.${state.forgeLv} · 星晶 ${state.crystals} · 装备 ${Object.values(state.equipped).filter(Boolean).length} 件</small></button>`,
            )
            .join('') || '<p>还没有快照，或浏览器不允许使用本机数据库。</p>') +
          btn('settings', '返回设置', 'wide'),
      )
      return
    }
    case 'restoreState':
      if (dialog === 'history')
        open(
          'restoreState',
          '恢复历史进度',
          '<p>用所选存档替换当前进度？</p>' +
            group(btn('settings', '取消'), btn('restoreNow:' + a, '确认恢复', 'gold')),
        )
      return
    case 'restoreNow':
      if (dialog === 'restoreState' && session && historyStates[a]) {
        session.checkpoint = session.previous
        replace(historyStates[a])
        historyStates = []
        notify('已恢复历史进度')
      }
      return
    case 'export': {
      save()
      const code = $('code')
      code.value = encode(s)
      code.focus()
      code.select()
      try {
        await navigator.clipboard.writeText(code.value)
        notify('已复制存档码')
      } catch {
        let copied = false
        try {
          copied = document.execCommand('copy')
        } catch {}
        notify(copied ? '已复制存档码' : '存档码已选中，请手动复制')
      }
      return
    }
    case 'import': {
      try {
        const data = decode($('code').value)
        accrue(data)
        if (session) session.checkpoint = session.previous
        replace(data)
        notify('存档已恢复')
      } catch {
        notify('存档码无效，原进度已保留')
      }
      return
    }
    case 'reset':
      open(
        'reset',
        '重置存档',
        '<p>将清除当前账号的养成进度和试炼纪录。请先导出备份。</p>' +
          group(btn('settings', '取消'), btn('confirmReset', '继续', 'danger')),
      )
      return
    case 'confirmReset':
      open(
        'confirm',
        '最后确认',
        '<p>确定清空当前角色的进度，从启星幼龙重新开始？</p>' +
          group(btn('close', '保留进度'), btn('erase', '确认清空', 'danger')),
      )
      return
    case 'erase':
      if (dialog === 'confirm') {
        if (session) session.checkpoint = session.previous
        replace(fresh())
      }
      return
  }
  commit()
}
const editable = (target) => target.closest?.('input,textarea,[contenteditable="true"]')
for (const type of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'gesturechange'])
  document.addEventListener(
    type,
    (e) => {
      if (!editable(e.target)) e.preventDefault()
    },
    { passive: false },
  )
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1 && !editable(e.target) && e.cancelable) e.preventDefault()
  },
  { passive: false },
)
// A browser may consume the first tap after a fast swipe as a fling stop.
// Dispatch deliberate expedition taps at touchend, retaining keyboard and mouse click handling.
let pendingTap = null
document.addEventListener(
  'touchstart',
  (e) => {
    const btn = e.target.closest?.('button[data-do^="link"]')
    const touch = e.touches[0]
    pendingTap =
      btn && e.touches.length === 1
        ? { btn, x: touch.clientX, y: touch.clientY, id: touch.identifier }
        : null
  },
  { passive: true },
)
document.addEventListener('touchcancel', () => {
  pendingTap = null
})
document.addEventListener(
  'touchend',
  (e) => {
    const t = pendingTap
    pendingTap = null
    if (!t || !e.cancelable || e.touches.length || !t.btn.isConnected || t.btn.disabled) return
    const end = e.changedTouches[0]
    if (
      t.id === end.identifier &&
      Math.hypot(end.clientX - t.x, end.clientY - t.y) < 12 &&
      t.btn.contains(document.elementFromPoint(end.clientX, end.clientY))
    ) {
      e.preventDefault()
      t.btn.click()
    }
  },
  { passive: false },
)
document.addEventListener('pointerdown', unlock)
document.addEventListener('click', (event) => {
  if (event.target === $('veil') && !locked) close()
  const key = event.target.closest('[data-do]')?.dataset.do
  if (!key) return
  if (dialog && !event.target.closest('#modal')) return
  play()
  handle(key)
})
document.addEventListener('change', (event) => {
  const k = event.target.dataset.filter
  if (k) {
    s.filters[k] = event.target.checked
    commit()
  }
})
function input() {
  if (!game) return
  const down = (a, b) => Number(held.has(a) || held.has(b))
  const x = joy ? joy.dx / 38 : down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA')
  const y = joy ? joy.dy / 38 : down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW')
  const d = Math.max(1, Math.hypot(x, y))
  game.move = { x: x / d, y: y / d }
}
document.addEventListener('keydown', (e) => {
  if ($('phoneDialog').open || !active || conflict) return
  if (e.code === 'Escape') {
    if (!$('tutorial').hidden && !dialog && !game && view === 'home') tutorial.skip()
    else if (!dialog && view === 'voyage') expedition.command('linkLeave')
    else if (!dialog) pause()
    else if (!locked) close()
  }
  if (!game || dialog) return
  if (e.code === 'KeyE' && !e.repeat) strike()
  if (e.code.startsWith('Shift') && !e.repeat) game.dash()
  if (e.code === 'Space') {
    e.preventDefault()
    unlock()
    game.awaken()
  }
  held.add(e.code)
  input()
})
document.addEventListener('keyup', (e) => {
  held.delete(e.code)
  input()
})
const arena = $('arena')
const pursue = $('pursue'),
  targetBeat = pursue.querySelector('i'),
  strikeName = pursue.querySelector('span')
pursue.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  e.preventDefault()
  strike()
})
pursue.addEventListener('click', (e) => {
  if (!e.detail) strike()
})
function showPursuit(g) {
  const q = g.pursuit
  const cd = q.next - g.elapsed
  const ready = cd <= 0 && q.lock && g.down <= 0
  const mode = ready ? (g.onBeat ? 'golden' : 'ready') : 'waiting'
  if (pursue.className !== mode) pursue.className = mode
  const label =
    cd > 0
      ? cd.toFixed(1) + ' 秒'
      : !ready
        ? '索敌'
        : g.onBeat
          ? q.lock.telegraph || q.lock.aim
            ? '打断！'
            : q.lock.seal
              ? '破印！'
              : '追击！'
          : '追击'
  if (strikeName.textContent !== label) strikeName.textContent = label
  if (ready)
    targetBeat.style.transform = 'scale(' + (1 + 0.32 * Math.max(0, 1 - g.beat / 1.77)) + ')'
}

function strike(e) {
  if (!game || dialog || conflict || !active) return
  const v = game.camera
  if (!v) return
  const hit = e
    ? game.pursue((e.offsetX - v.x) / v.scale, (e.offsetY - v.y) / v.scale)
    : game.pursue()
  if (!hit) return
  const first = !(s.coach.mask & 8)
  tutorial.note('battle')
  if (first) commit()
}
arena.addEventListener('pointerdown', (e) => {
  if (!game || dialog || e.button !== 0) return
  if (joy) {
    if (joy.drag && e.pointerId !== joy.id) strike(e)
    return
  }
  arena.setPointerCapture(e.pointerId)
  joy = {
    x: e.offsetX,
    y: e.offsetY,
    dx: 0,
    dy: 0,
    id: e.pointerId,
    start: e.timeStamp,
    drag: false,
  }
})
arena.addEventListener('pointermove', (e) => {
  if (joy?.id !== e.pointerId) return
  const x = e.offsetX - joy.x,
    y = e.offsetY - joy.y,
    r = Math.hypot(x, y)
  if (!joy.drag && r < 8) return
  joy.drag = true
  const power = Math.min(38, Math.max(0, r - 3) * 1.22) / Math.max(1, r)
  joy.dx = x * power
  joy.dy = y * power
  if (r > 38) {
    joy.x = e.offsetX - joy.dx
    joy.y = e.offsetY - joy.dy
  }
  input()
})
for (const key of ['pointerup', 'pointercancel', 'lostpointercapture'])
  arena.addEventListener(key, (e) => {
    if (joy?.id !== e.pointerId) return
    const tap =
      !joy.drag &&
      key === 'pointerup' &&
      e.timeStamp - joy.start < 320 &&
      Math.hypot(e.offsetX - joy.x, e.offsetY - joy.y) < 10
    joy = null
    input()
    if (tap) strike(e)
  })
$('dash').addEventListener('pointerdown', (e) => {
  e.preventDefault()
  if (!dialog) game?.dash()
})
$('dash').addEventListener('click', () => {
  if (!dialog) game?.dash()
})
$('ult').addEventListener('pointerdown', (e) => {
  e.preventDefault()
  game?.awaken()
})
$('ult').addEventListener('click', () => game?.awaken())
let prev = 0,
  lastHud = 0,
  world = 0,
  loadout = ''
function showLoadout() {
  const w = game.levels
  const html = Object.entries(w)
    .filter(([id]) => id.startsWith('wp_'))
    .map(
      ([id, n]) =>
        `<span class="${resonance(w, id) ? 'paired' : ''}">${img(id)}<b>${n === 5 ? '★' : n}</b></span>`,
    )
    .join('')
  if (html !== loadout) {
    $('loadout').innerHTML = html
    loadout = html
  }
}
function frame(now) {
  const dt = Math.min(0.12, Math.max(0, (now - prev) / 1000))
  prev = now
  if (active && !conflict && !document.hidden) {
    if (game) {
      if (!dialog) {
        const stop = quiet() ? 0 : Math.min(dt, game.pursuit.stop)
        game.pursuit.stop = Math.max(0, game.pursuit.stop - dt)
        for (let n = dt - stop; n > 0; n -= 1 / 60) game.step(Math.min(n, 1 / 60))
        renderGame(arena, game, joy)
        showPursuit(game)
        if (now - lastHud > 85) {
          lastHud = now
          showLoadout()
          $('hud').innerHTML = hud(game)
          $('dash').classList.toggle('waiting', game.dashCD > 0 && game.parry <= 0)
          $('dash').firstElementChild.textContent =
            game.parry > 0
              ? '星盾中'
              : game.dashCD > 0
                ? game.dashCD.toFixed(1) + ' 秒'
                : '星盾弹反'
          $('ult').classList.toggle('waiting', game.charge > 0)
          $('ult').firstElementChild.textContent =
            game.ult > 0 ? '觉醒中' : game.charge > 0 ? Math.ceil(game.charge) + ' 秒' : '星界觉醒'
        }
        gameDialog()
      }
    } else if (view === 'home') {
      world += dt
      drawPatrol(world, dt)
      duet.frame(now)
    }
  }
  requestAnimationFrame(frame)
}
let away = false
function hide() {
  if (active && !away) {
    forgeInput.cancel()
    duet.cancel()
    pause()
    save()
    away = true
  }
}
function resume() {
  if (!active || !away) return
  away = false
  accrue(s)
  prev = performance.now()
  commit()
  if (
    view !== 'voyage' &&
    !dialog &&
    !game &&
    s.offline.exp &&
    s.offline.seconds >= OFFLINE_POPUP_MIN
  )
    panel('offline')
}
window.addEventListener('pagehide', hide)
window.addEventListener('pageshow', resume)
window.addEventListener('blur', resetInput)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hide()
  else {
    resume()
    checkUpdate()
  }
})
setInterval(() => {
  if (active && !away) {
    const attempts = s.raidLeft
    commit()
    if (s.raidLeft !== attempts && !game) {
      if (view === 'abyss') $('abyss').innerHTML = ui.lobby(s)
      if (dialog === 'raid') panel('raid')
    }
  }
}, 5000)
function logout() {
  tutorial?.reset()
  expedition.reset()
  $('app').classList.remove('sailing')
  forgeInput.cancel()
  view = 'home'
  const name = session?.name || ''
  active = false
  away = false
  if (session) forgetSession()
  session?.key.fill(0)
  session = null
  conflict = false
  guestBase = null
  historyStates = []
  clearTimeout(autoTimer)
  clearTimeout(toastTimer)
  $('toast').classList.remove('show')
  try {
    sessionStorage.removeItem('playing-guest')
  } catch {}
  close()
  s = fresh()
  drawPatrol = patrol($('patrol'), s, update)
  $('abyss').replaceChildren()
  $('patrol').width = 0
  update()
  showGate(name)
}
function enter(next, state) {
  session = next
  active = true
  away = false
  conflict = false
  try {
    guestBase = next ? null : localStorage.getItem(SAVE_KEY)
    if (next) sessionStorage.removeItem('playing-guest')
    else sessionStorage.setItem('playing-guest', '1')
  } catch {
    guestBase = null
  }
  prev = performance.now()
  world = 0
  replace(state)
  if (next?.recovered) notify('已从加密副本恢复账号进度')
  if (next && navigator.storage?.persist) navigator.storage.persist().catch(() => {})
}
let swRegistration = null,
  hadController = !!navigator.serviceWorker?.controller
function checkUpdate() {
  swRegistration?.update().catch(() => {})
}
function showUpdateReady() {
  const bar = $('updateReady')
  if (bar) bar.hidden = false
}
initGate(enter)
try {
  if (!names().length && sessionStorage.getItem('playing-guest') === '1') {
    $('guest').click()
  }
} catch {}
$('reloadApp').onclick = () => {
  if (!active || save()) location.reload()
  else notify('保存失败，请先导出备份或复制存档码')
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) {
      hadController = true
      return
    }
    showUpdateReady()
  })
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((registration) => {
      swRegistration = registration
      registration.update().catch(() => {})
    })
    .catch(() => notify('离线缓存未就绪'))
}
loadImages().then(() => requestAnimationFrame(frame))
