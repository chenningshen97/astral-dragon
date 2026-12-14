import { persistProfile, downloadBackup } from './accounts.js'
import { initGate, showGate, phoneHelp } from './entry.js'
import { tiers } from './data/tiers.js'
import { slots, stats, rarities } from './data/items.js'
import { weapons, resonance } from './data/weapons.js'
import { fresh, accrue, persist, encode, decode, claim, dateKey, checkDay } from './save.js'
import { play, mute, unlock } from './audio.js'
import { Game, settle, modes } from './roguelike.js'
import * as cult from './cultivation.js'
import * as ui from './panels.js'
import { renderGame, hud } from './battleView.js'
import { patrol, loadImages } from './art.js'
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
let drawPatrol = patrol($('patrol'), s, () => update())
const held = new Set()
const soundIcon = () =>
  `<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="${s.muted ? 'm17 10 5 5m0-5-5 5' : 'M16 8q4 4 0 8m3-11q7 7 0 14'}"/></svg>`
function notify(str) {
  clearTimeout(toastTimer)
  $('toast').textContent = str
  $('toast').classList.add('show')
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2100)
}
function save() {
  if (!active) return false
  let ok = false
  try {
    if (session) {
      persistProfile(session, s)
      ok = true
    } else ok = persist(s)
  } catch (e) {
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
  $('realm').textContent = tiers[s.tier - 1].name
  $('power').textContent = fmt(p.power)
  for (const id of ['crystals', 'stardust', 'petTickets']) {
    $(id).textContent = s[id] >= 100000 ? (s[id] / 10000).toFixed(1) + '万' : fmt(s[id])
    $(id).parentNode.title = ui.currencies[id] + ' ' + fmt(s[id])
  }
  $('exp').textContent = next ? fmt(s.exp) + ' / ' + fmt(next.exp) : '已圆满'
  $('fill').style.width = (next ? Math.min(100, (100 * s.exp) / next.exp) : 100) + '%'
  $('promote').classList.toggle('ready', !!next && s.exp >= next.exp)
  $('promote').textContent = next ? '渡劫突破' : '太初之境'
  $('forgeLv').textContent = 'Lv.' + s.forgeLv
  $('tenHint').textContent = s.tier < 4 ? '四阶解锁' : s.auto ? '停止自动' : '筛选设置'
  $('hitLabel').textContent = s.pending.length ? '查看装备' : '敲碎星晶'
  $('sound').innerHTML = soundIcon()
  mute(s.muted)
  for (const [key, val] of Object.entries({
    sign: s.daily.sign !== dateKey(),
    offline: s.offline.exp,
    bounty: ui.tasks(s, true).some((x) => x.can),
    achievements: ui.tasks(s, false).some((x) => x.can),
  }))
    action(key).classList.toggle('dot', !!val)
}
function commit() {
  update()
  save()
}
function open(id, title, body, block = false) {
  const prev = dialog === id ? $('modal').querySelector('.body')?.scrollTop : 0
  dialog = id
  locked = block
  $('veil').hidden = false
  $('app').inert = true
  $('modal').innerHTML =
    `<div class="head"><h2 id="title">${title}</h2>${block ? '' : '<button data-do="close" aria-label="关闭">×</button>'}</div><div class="body">${body}</div>`
  $('modal').querySelector('.body').scrollTop = prev || 0
}
function close() {
  $('veil').hidden = true
  $('app').inert = false
  $('modal').replaceChildren()
  dialog = ''
  locked = false
}
function replace(data) {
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
function settings() {
  return (
    '<div class="account-box"><div class="account-bar"><div><small>当前账号</small><b id="profileLabel"></b></div>' +
    btn('switchAccount', session ? '退出并切换' : '登录 / 注册') +
    '</div>' +
    group(btn('phone', '手机扫码游玩'), session ? btn('backup', '导出账号备份') : '') +
    '<small>' +
    (session
      ? '备份含当前进度和账号，换设备后在登录页导入，使用原密码解锁。'
      : '本机游客进度会保留，注册时可复制到新账号。') +
    '</small></div>' +
    group(btn('sound', s.muted ? '开启音效' : '关闭音效'), btn('wallet', '资源详情')) +
    '<p>每 5 秒自动保存。清除浏览器数据会删除进度。存档码只含游戏进度，未加密，请自行保管。</p>' +
    '<textarea id="code" aria-label="存档码" rows="3" placeholder="在这里粘贴 Base64 存档码"></textarea>' +
    group(btn('export', '复制存档码', 'gold'), btn('import', '导入存档码')) +
    '<p>iPhone 请用 Safari 通过 HTTPS 打开，选择「分享 → 添加到主屏幕」。首次联网缓存完成后即可离线游玩。</p>' +
    '<small id="cacheState">离线缓存检查中</small>' +
    btn('reset', '重置存档', 'danger wide')
  )
}
function panel(id, arg) {
  const views = {
    wallet: ['资源详情', ui.wallet],
    offline: ['巡游收益', ui.offline],
    tiers: ['境界之路', ui.realms],
    break: ['渡劫突破', ui.duelPanel],
    gear: ['我的装备', ui.gear],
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
  const [name, render] = views[id]
  open(id, name, render(s))
  if (id === 'settings') {
    $('profileLabel').textContent = session?.name || '游客'
    $('cacheState').textContent = navigator.serviceWorker?.controller
      ? '离线缓存已就绪'
      : 'serviceWorker' in navigator
        ? '等待离线缓存完成'
        : '当前地址不支持离线缓存'
    navigator.serviceWorker?.ready.then(() => {
      if ($('cacheState')) $('cacheState').textContent = '离线缓存已就绪'
    })
  }
  return true
}
function switchView(id) {
  if (game || busy) return
  view = id
  $('home').hidden = id !== 'home'
  $('abyss').hidden = id !== 'abyss'
  for (const key of ['home', 'abyss']) action(key).classList.toggle('active', key === id)
  if (id === 'abyss') {
    $('abyss').innerHTML = ui.lobby(s)
    s.auto = false
    commit()
  }
}
function scheduleAuto() {
  clearTimeout(autoTimer)
  if (!s.auto) return
  if (s.crystals < 10) {
    s.auto = false
    commit()
    notify('星晶不足，已停止自动锻造')
    return
  }
  autoTimer = setTimeout(() => {
    if (!s.auto) return
    if (document.hidden || dialog || busy || game) {
      scheduleAuto()
      return
    }
    smash(10)
  }, 1500)
}
function smash(n) {
  if (busy) return
  if (s.pending.length) {
    panel('compare')
    return
  }
  const q = cult.forge(s, n)
  if (q === undefined) {
    notify('星晶不足，试炼可获得星晶')
    return
  }
  busy = true
  commit()
  play('hit')
  const shard = action('hit')
  shard.style.setProperty('--beam', rarities[q].color)
  shard.classList.add('strike')
  setTimeout(() => {
    shard.classList.remove('strike')
    busy = false
    if (s.pending.length) {
      play('loot')
      panel('compare')
    } else notify('十件装备已自动炼化')
    scheduleAuto()
  }, 430)
}
function resetInput() {
  held.clear()
  joy = null
  if (game) game.move = { x: 0, y: 0 }
}
function begin(mode) {
  if (!modes[mode] || (mode === 'duel' && (!tiers[s.tier] || s.exp < tiers[s.tier].exp))) return
  s.auto = false
  commit()
  close()
  resetInput()
  game = new Game(s, mode)
  $('app').classList.add('fighting')
  $('battle').hidden = false
  $('home').hidden = $('abyss').hidden = true
  $('hud').innerHTML = hud(game)
  play('skill')
  notify('拖动或用方向键移动 · 点击觉醒释放大招')
}
function leave() {
  resetInput()
  game = null
  close()
  $('battle').hidden = true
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
      group(btn('resume', '继续战斗', 'gold'), btn('quit', game.duel ? '放弃挑战' : '结束并结算')),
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
    if (g.duel && g.won) cult.promote(s)
    const gain = settle(s, g)
    commit()
    play(g.won ? 'star' : 'loot')
    open(
      'result',
      g.duel ? (g.won ? '渡劫成功' : '渡劫未成') : g.won ? '试炼通关' : '试炼结算',
      ui.summary(g, gain),
      true,
    )
  }
}
async function handle(key) {
  const [op, a, b] = key.split(':')
  if (busy || !active) return
  checkDay(s)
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
  if (game) {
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
    logout()
    return
  }
  if (op === 'phone') {
    phoneHelp()
    return
  }
  if (op === 'backup' && session) {
    if (save()) downloadBackup(session)
    else notify('未能保存最新进度，请复制存档码。')
    return
  }
  if (panel(op, a)) return
  switch (op) {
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
      smash(10)
      return
    case 'auto':
      s.auto = true
      close()
      smash(10)
      break
    case 'equip':
    case 'recycle': {
      const gain = cult.decide(s, op === 'equip')
      if (gain) notify('炼化获得 ' + gain.exp + ' 修为 · ' + gain.stardust + ' 星尘')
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
        notify('存档码已选中，请手动复制')
      }
      return
    }
    case 'import': {
      try {
        const data = decode($('code').value)
        accrue(data)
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
        '<p>重置后无法撤销，确定从启星幼龙重新开始？</p>' +
          group(btn('close', '保留进度'), btn('erase', '确认清空', 'danger')),
      )
      return
    case 'erase':
      if (dialog === 'confirm') replace(fresh())
      return
  }
  commit()
}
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
  if ($('phoneDialog').open || !active) return
  if (e.code === 'Escape') {
    if (!dialog) pause()
    else if (!locked) close()
  }
  if (!game || dialog) return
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
arena.addEventListener('pointerdown', (e) => {
  if (joy || !game || dialog) return
  arena.setPointerCapture(e.pointerId)
  joy = { x: e.offsetX, y: e.offsetY, dx: 0, dy: 0, id: e.pointerId }
})
arena.addEventListener('pointermove', (e) => {
  if (joy?.id !== e.pointerId) return
  const x = e.offsetX - joy.x,
    y = e.offsetY - joy.y,
    d = Math.max(1, Math.hypot(x, y) / 38)
  joy.dx = x / d
  joy.dy = y / d
  input()
})
for (const key of ['pointerup', 'pointercancel', 'lostpointercapture'])
  arena.addEventListener(key, (e) => {
    if (joy?.id === e.pointerId) {
      joy = null
      input()
    }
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
  if (active && !document.hidden) {
    if (game) {
      if (!dialog) {
        for (let n = dt; n > 0; n -= 1 / 60) game.step(Math.min(n, 1 / 60))
        renderGame(arena, game, joy)
        if (now - lastHud > 85) {
          lastHud = now
          showLoadout()
          $('hud').innerHTML = hud(game)
          $('ult').classList.toggle('waiting', game.charge > 0)
          $('ult').firstElementChild.textContent =
            game.ult > 0 ? '觉醒中' : game.charge > 0 ? Math.ceil(game.charge) + ' 秒' : '星界觉醒'
        }
        gameDialog()
      }
    } else if (view === 'home') {
      world += dt
      drawPatrol(world, dt)
    }
  }
  requestAnimationFrame(frame)
}
let away = false
function hide() {
  if (active && !away) {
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
  if (!dialog && !game && s.offline.exp) panel('offline')
}
window.addEventListener('pagehide', hide)
window.addEventListener('pageshow', resume)
window.addEventListener('blur', resetInput)
document.addEventListener('visibilitychange', () => (document.hidden ? hide() : resume()))
setInterval(() => {
  if (active && !away) commit()
}, 5000)
function logout() {
  const name = session?.name || ''
  active = false
  away = false
  session?.key.fill(0)
  session = null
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
  try {
    if (next) sessionStorage.removeItem('playing-guest')
    else sessionStorage.setItem('playing-guest', '1')
  } catch {}
  prev = performance.now()
  world = 0
  replace(state)
}
initGate(enter)
try {
  if (sessionStorage.getItem('playing-guest') === '1') {
    $('guest').click()
  }
} catch {}
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => notify('离线缓存未就绪'))
loadImages().then(() => requestAnimationFrame(frame))
