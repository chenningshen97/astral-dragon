import * as L from './starlink.js'
import { expNeed } from './data/tiers.js'
import { dateKey } from './save.js'
import { img, btn, fmt, group, gains } from './panels.js'
import { play, chime } from './audio.js'
import { artKey } from './art.js'
const $ = (id) => document.getElementById(id)
const gems = ['gem_flare', 'gem_guard', 'gem_sun', 'gem_prism']
const orb = (i) => img(gems[i], 'rune')
const dangerHint = '× 扣 18 生命，蓝盾或打断可净化 · ✦ 收尾 +18 伤害'
const hintText = '划过相邻的同色星石，连满 3 颗松手'
const drops = (p) =>
  gains(
    Object.fromEntries(
      ['exp', 'crystals', 'forgeEssence', 'stardust', 'reforgeStones']
        .filter((k) => p[k])
        .map((k) => [k, p[k]]),
    ),
  )
const legend = () =>
  '<div class="rune-key">' +
  ['强攻', '护盾', '蓄能', '万能'].map((s, i) => '<span>' + orb(i) + s + '</span>').join('') +
  '</div>'
function help(r) {
  return (
    legend() +
    '<div class="instructions"><p>横、竖、斜都能连。沿线回划可撤回，松手出招。也可以逐颗点选，再点末尾确认。连到 6 颗时，末尾会留下一颗紫色万能星。</p><p>仅在红色「本回合出击」时，按弱点图标连出指定数量可打断。若还剩 2 回合，先蓄能或叠盾，保留弱点星石。打断后敌人会改变弱点。每 6 回合敌人攻击提高 8 点。</p><p>蚀月挑战中，每途经一枚红 × 会直接失去 18 生命，护盾无法抵挡。连蓝盾或打断可净化整条线。以金 ✦ 结尾可追加 18 伤害，试试把路线反过来划。</p><p>每颗蓝盾加 5 护盾，最多 45 点。金星提供双倍能量。能量满后点伙伴头像释放技能，不耗回合。</p>' +
    (r
      ? '<p>' +
        L.companions[r.pet].spell +
        ' · ' +
        L.companions[r.pet].desc +
        '。本场连线伤害受装备加成 ' +
        r.boost +
        '%。' +
        (r.hard ? L.trials[r.trial] : '') +
        '</p>' +
        r.picks.map((i) => '<p>' + L.boons[i][0] + ' · ' + L.boons[i][1] + '</p>').join('')
      : '') +
    '<p>每次打断、最长连线达到 7 颗、14 回合内通关、剩余生命超过 65，各计 1 分。合计 3 分得两星。5 分且至少有一次 7 连可得三星。提示最多展示 5 颗，试着自己延长连线。</p></div>'
  )
}
function dock(s) {
  const v = s.voyage,
    p = v.pet,
    m = L.companions[p],
    n = v.bond[p],
    lv = L.bondLevel(n)
  return `<div class="captains">${L.companions.map((m, i) => `<button data-do="linkPet:${i}" aria-pressed="${i === p}">${img(m.art)}<b>${m.name}</b><small>羁绊 ${L.bondLevel(v.bond[i])} / 5</small></button>`).join('')}</div>
 <div class="link-note"><b>${m.kind} · ${m.spell}</b><p>${m.desc}</p><small>永久${m.passive} +${lv * (p + 1)}%${p === 1 && lv ? `（至少 +${lv}）` : ''}　${lv === 5 ? '已满级' : '通关 ' + n + ' / ' + [1, 3, 6, 10, 15][lv] + ' 局升至下级'}</small></div>
 <div class="link-record"><span>远征胜场<b>${v.wins}</b></span><span>历史最高<b>${fmt(v.best)}</b></span><span>最长星链<b>${v.longest}</b></span><span>今日蚀月<b>${fmt(v.dailyBest)}</b></span></div>
 <p class="link-brief">每日前 3 胜额外获得修为和 5 枚星晶，三星再得重铸石。今日剩 ${3 - v.bonus} 次。</p>
 ${btn('linkStart:0', '启程　·　星辉航线', 'gold wide')}
 ${btn('linkStart:1', v.wins ? '蚀月挑战　·　' + L.trials[L.constellation(dateKey()) % 3] : '通关一次解锁每日蚀月挑战', 'wide eclipse', !v.wins)}
 <small class="link-foot">${v.wins ? '蚀月每日固定开局。绕开红 ×，用金 ✦ 收尾。' : '选择任意伙伴出发。三战连胜可提升羁绊。'}</small>`
}
const bar = (value, max) =>
  `<span class="life-track"><i style="width:${(100 * value) / max}%"></i></span>`
function scene(s, r) {
  const [title, art] = L.foe(r),
    m = L.companions[r.pet]
  return `<div class="voy-top">
 <button data-do="linkLeave" aria-label="暂离并保留进度">‹　暂离</button>
 <b>${r.hard ? '蚀月挑战' : '星链远征'}<small>${['流萤渡口', '失落王庭', '绯月之巅'][r.wave]}　${r.wave + 1} / 3</small></b>
 <button data-do="linkHelp">玩法　?</button></div>
 <div class="voy-play">
 <div class="voy-duel">
 <div class="foe-stat"><b>${title}</b><span>${r.enemy} / ${L.maxHP(r)}</span>${bar(r.enemy, L.maxHP(r))}<small>${L.rule(r)}</small></div>
 <div class="actors">${img(artKey(s.tier), 'link-me')}${img(art, 'link-enemy')}<i id="combatText"></i></div>
 <div class="intent ${r.tick === 1 ? 'alert' : ''}"><span>${r.tick === 1 ? '本回合出击' : '2 回合后出击'} <b>−${L.danger(r)}</b></span><span>${orb(r.weak)} ${L.weaknessNeed(r)} 连${r.tick === 1 ? '打断' : '预备'}</span></div>
 </div>
 <div class="orbit-deck">
 <div class="link-tools"><span>第 ${r.turn + 1} 回合</span>${legend()}<button data-do="linkHint">提示</button></div>
 <div id="board" aria-label="星石盘">${r.board.map((i, k) => `<button data-cell="${k}" class="${L.sigil(r, k)}" aria-label="第${Math.floor(k / 5) + 1}行第${(k % 5) + 1}列，${L.symbols[i]}${L.sigil(r, k) === 'curse' ? '，蚀印' : L.sigil(r, k) ? '，彗星' : ''}">${orb(i)}${L.sigil(r, k) ? `<i class="sigil">${L.sigil(r, k) === 'curse' ? '×' : '✦'}</i>` : ''}</button>`).join('')}<svg viewBox="0 0 500 500" id="trace" aria-hidden="true"><polyline/></svg></div>
 <div id="previewLine" aria-live="polite">${r.hard ? dangerHint : hintText}</div></div>
 <div class="ally-bar">
 <div class="my-life"><b>生命　${r.hp} / 100</b><span>护盾 +${r.guard}</span>${bar(r.hp, 100)}</div>
 <button id="invoke" data-do="linkCast" class="${r.power === L.capacity(r) ? 'charged' : ''}">${img(m.art)}<span>${m.spell}<small>${r.power === L.capacity(r) ? '点击释放' : '蓄能 ' + r.power + ' / ' + L.capacity(r)}</small></span></button></div>
 </div>`
}
function result(r, p, s) {
  const need = expNeed(s.tier)
  const won = r.phase === 'won',
    bank = r.phase === 'camp'
  return `<div class="link-result">${img(won ? L.companions[r.pet].art : bank ? 'ui_chest' : 'hero_hurt', 'feature')}${won ? `<div class="star-rank">${'★'.repeat(p.stars)}<span>${'★'.repeat(3 - p.stars)}</span></div><h3>${fmt(p.score)} 分</h3>` : ''}
 <p>${r.turn} 回合　${r.interrupts} 次打断　最高 ${r.hits} 连</p>
 <div class="link-note">${drops(p) || '连蓝盾抵御反击，或用弱点打断对手。'}</div>
 ${s.tier < 24 ? `<div class="voy-exp"><span>修为　${fmt(s.exp)} / ${fmt(need)}</span>${bar(Math.min(s.exp, need), need)}</div>` : ''}
 <p>${won ? (p.rankUp ? '羁绊升级，永久属性已生效！' : '与 ' + L.companions[r.pet].name + ' 的羁绊 +1') + (p.bonus ? ' · 今日加成已计入' : '') : bank ? '奖励已保存，今日加成次数保留。' : '在反击前消除弱点，或请汐音为你治疗。'}</p></div>${group(btn('linkLeave', '返回修途'), btn('linkAgain', '换旅伴'), btn('linkReplay:' + Number(r.hard), '再战一次', 'gold'))}`
}
export function makeVoyage({ onTrace, state, commit, open, close, depart, canPlay, notify }) {
  const root = $('voyage')
  let pointer = null,
    ids = [],
    timer,
    animating = false,
    lastXY,
    wasDrag = false,
    tappedEnd = false
  const run = () => state().voyage.run
  const interact = () => canPlay() && !animating && run()?.phase === 'play'
  function clear() {
    pointer = null
    ids = []
    lastXY = null
    wasDrag = false
    tappedEnd = false
  }
  function reset() {
    clear()
    clearTimeout(timer)
    animating = false
    root.replaceChildren()
    root.hidden = true
  }
  function paint() {
    const r = run()
    if (!r) return
    clear()
    root.innerHTML = scene(state(), r)
    root.dataset.wave = r.wave
    if (r.phase === 'choose') {
      open(
        'linkBoon',
        '旅途奇遇 · 选择一项祝福',
        '<p class="link-brief">祝福在本次远征内持续生效</p>' +
          r.pool
            .map(
              (k) =>
                `<button class="choice card blessing" data-do="linkBoon:${k}">${img(L.boons[k][2], 'thumb')}<div><b>${L.boons[k][0]}</b><small>${L.boons[k][1]}</small></div></button>`,
            )
            .join('') +
          btn('linkLeave', '暂离并保留进度', 'wide'),
        true,
      )
    } else if (r.phase === 'camp') {
      open(
        'linkCamp',
        '归航，还是再战一次？',
        `<div class="camp-view">${img('bond_boss', 'feature')}<h3>蚀心龙 · 暮烬</h3><p>剩余生命 ${r.hp}　护盾 ${r.guard}　蓄能 ${r.power}</p><div class="link-note">现在返航可得<br>${drops(L.payout(r, state().voyage, state().tier))}</div><p>胜利可获得羁绊和更多星晶。若战败，只能带回少量修为和星尘。</p></div>` +
          group(btn('linkBank', '带奖励返航'), btn('linkBoss', '挑战暮烬', 'gold')),
        true,
      )
    } else if (!r.turn && !state().voyage.wins) hint(true)
  }
  function hint(initial = false) {
    if (!interact()) return
    clear()
    mark()
    const r = run(),
      path = initial ? [10, 11, 12, 13, 14] : L.suggest(r.board, r.tick === 1 ? r.weak : -1)
    path.forEach((i, j) => {
      const el = $('board').children[i]
      el.classList.add('guided')
      el.style.setProperty('--n', j)
      el.dataset.step = j + 1
    })
    $('previewLine').textContent = initial
      ? '跟着数字划过中间一行，紫星可代替任意颜色'
      : run().hard
        ? '留意红 ×，金 ✦ 留在末尾'
        : '按数字划过，试着再往后多连几颗'
  }
  function mark() {
    const board = $('board'),
      r = run()
    if (!board || !r) return
    Array.from(board.children)
      .slice(0, 25)
      .forEach((el, i) => {
        el.classList.remove('guided')
        el.classList.toggle('linked', ids.includes(i))
        el.classList.toggle('dim', ids.length && !ids.includes(i) && !L.canLink(r.board, ids, i))
      })
    $('trace').firstElementChild.setAttribute(
      'points',
      ids.map((i) => (i % 5) * 100 + 50 + ',' + (Math.floor(i / 5) * 100 + 50)).join(' '),
    )
    const p = L.previewLink(r, ids)
    const bar = root.querySelector('.foe-stat .life-track i')
    bar.style.setProperty(
      '--remaining',
      (100 * Math.max(0, r.enemy - (p?.damage || 0))) / r.enemy + '%',
    )
    $('previewLine').classList.toggle('risk', !!p?.backlash)
    board.classList.toggle('cleansed', !!p?.purified)
    $('previewLine').textContent = p
      ? `${p.n} 连　${p.damage} 伤害${p.comet ? ' ✦' : ''}${p.backlash ? '　生命 −' + p.backlash : p.purified ? '　净化' : ''}${p.ward ? '　护盾 +' + p.ward : ''}${p.heal ? '　回复 +' + p.heal : ''}${p.interrupt ? '　✦ 打断' : p.damage >= r.enemy ? '　✦ 击破' : '　蓄能 +' + p.gain}`
      : ids.length
        ? '再连 ' + (3 - ids.length) + ' 颗 · 可斜连或回划'
        : r.hard
          ? dangerHint
          : hintText
  }
  function append(i, canRestart = false) {
    if (i < 0 || ids.at(-1) === i) return
    if (ids.at(-2) === i) ids.pop()
    else if (L.canLink(run().board, ids, i)) ids.push(i)
    else if (canRestart) ids = [i]
    else return
    chime(ids.length)
    mark()
  }
  function pos(x, y, b) {
    const a = ((x - b.left) * 5) / b.width,
      d = ((y - b.top) * 5) / b.height
    if (a < 0 || a >= 5 || d < 0 || d >= 5 || Math.hypot((a % 1) - 0.5, (d % 1) - 0.5) > 0.46)
      return -1
    return Math.floor(d) * 5 + Math.floor(a)
  }
  function move(e) {
    if (pointer !== e.pointerId || !interact()) return
    const box = $('board').getBoundingClientRect(),
      dx = e.clientX - lastXY.x,
      dy = e.clientY - lastXY.y
    const steps = Math.min(60, Math.max(1, Math.ceil(Math.hypot(dx, dy) / (box.width * 0.05))))
    for (let i = 1; i <= steps; i++) {
      const k = pos(lastXY.x + (dx * i) / steps, lastXY.y + (dy * i) / steps, box)
      if (k >= 0 && k !== ids.at(-1)) {
        wasDrag = true
        append(k)
      }
    }
    lastXY = { x: e.clientX, y: e.clientY }
  }
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-cell]')
    if (!el || pointer !== null || !interact() || e.button !== 0) return
    e.preventDefault()
    pointer = e.pointerId
    root.setPointerCapture(pointer)
    lastXY = { x: e.clientX, y: e.clientY }
    wasDrag = false
    const k = +el.dataset.cell
    tappedEnd = ids.at(-1) === k
    append(k, true)
  })
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerup', (e) => {
    if (e.pointerId !== pointer) return
    if (!interact()) {
      clear()
      return
    }
    move(e)
    pointer = null
    if (wasDrag || tappedEnd) {
      if (ids.length >= 3) perform(false)
      else {
        clear()
        mark()
      }
    } else if (ids.length >= 3) $('previewLine').textContent += ' · 再点末颗出招'
  })
  function cancel() {
    if (pointer !== null || ids.length) {
      clear()
      mark()
    }
  }
  for (const k of ['pointercancel', 'lostpointercapture'])
    root.addEventListener(k, (e) => {
      if (e.pointerId === pointer) cancel()
    })
  window.addEventListener('blur', cancel)
  root.addEventListener('click', (e) => {
    if (!interact() || e.detail !== 0 || !e.target.closest('[data-cell]')) return
    const k = +e.target.closest('[data-cell]').dataset.cell
    if (ids.at(-1) === k && ids.length >= 3) perform(false)
    else append(k, true)
  })
  function finish(r, bank = false) {
    const p = L.settleLink(state(), dateKey(), bank)
    if (!p) return
    commit()
    open(
      'linkResult',
      p.stars ? '星链远征 · 凯旋' : bank ? '平安返航' : '星光未熄',
      result(r, p, state()),
      true,
    )
    play(p.stars ? 'chest' : 'loot')
  }
  function perform(spell) {
    if (!interact()) return
    if (spell) {
      clear()
      mark()
    }
    const r = run(),
      e = spell ? L.cast(r) : L.trace(r, ids)
    if (!e) {
      if (spell) notify(L.companions[r.pet].desc + ' · 能量未满')
      return
    }
    if (!spell) onTrace?.()
    animating = true
    const terminal = r.phase === 'won' || r.phase === 'lost'
    const p = terminal ? L.settleLink(state(), dateKey()) : null
    commit()
    play(spell ? 'skill' : e.interrupt ? 'star' : 'hit')
    root.querySelector('.actors').classList.add(spell ? 'summoning' : 'attacking')
    if (spell) root.querySelector('.link-me').src = 'assets/' + L.companions[r.pet].art + '.webp'
    $('combatText').textContent =
      (e.interrupt ? '打断！ ' : spell ? L.companions[r.pet].spell + ' ' : '') +
      '−' +
      (e.damage + (e.reflection || 0))
    root.querySelector('.foe-stat .life-track i').style.width = (100 * r.enemy) / L.maxHP(r) + '%'
    root.querySelector('.foe-stat .life-track i').style.removeProperty('--remaining')
    $('previewLine').textContent = e.backlash
      ? '蚀印 −' + e.backlash + ' 生命'
      : e.loss
        ? '受到 ' + e.loss + ' 伤害' + (e.block ? ' · 抵挡 ' + e.block : '')
        : e.interrupt
          ? '✦ 完美打断 ✦'
          : e.block
            ? '护盾抵挡 ' + e.block + ' 伤害'
            : e.spell
              ? '伙伴援护 · 不消耗回合'
              : e.n + ' 连！' + (e.n >= 6 ? '　获得万能星' : '')
    for (const i of ids) $('board').children[i].classList.add('burst-cell')
    const feedback = [
      spell ? L.companions[r.pet].spell : e.n + ' 连',
      '伤害 ' + (e.damage + (e.reflection || 0)),
    ]
    if (e.backlash) feedback.push('蚀印 −' + e.backlash)
    if (e.comet) feedback.push('彗星命中')
    if (e.loss) feedback.push('受伤 ' + e.loss)
    else if (e.interrupt) feedback.push('完美打断')
    else if (e.block) feedback.push('抵挡 ' + e.block)
    else if (e.heal) feedback.push('生命 +' + e.heal)
    else if (e.ward) feedback.push('护盾 +' + e.ward)
    if (e.n >= 6) feedback.push('万能星 +1')
    const actors = root.querySelector('.actors')
    if (!document.documentElement.classList.contains('quiet')) {
      const count = spell ? 18 : Math.min(22, 2 * e.n)
      for (let i = 0; i < count; i++) {
        const a = (i * 2 * Math.PI) / count,
          d = (i % 2 ? 43 : 75) * (spell ? 1.4 : 1)
        const star = document.createElement('i')
        star.className = 'link-spark'
        star.style.color = ['#ff9973', '#91faff', '#ffdd66', '#dfa8ff'][e.suit]
        actors.append(star)
        star.animate(
          [
            { transform: 'scale(0.7)' },
            {
              transform:
                'translate(' +
                Math.cos(a) * d +
                'px,' +
                Math.sin(a) * d +
                'px) scale(.16) rotate(85deg)',
              opacity: 0,
            },
          ],
          { duration: spell ? 445 : 270, easing: 'ease-out', fill: 'both' },
        )
      }
    }
    if (e.loss || e.backlash) root.querySelector('.my-life').classList.add('wounded')
    clear()
    const done = () => {
      animating = false
      if (!canPlay()) return
      if (p) {
        open('linkResult', p.stars ? '星链远征 · 凯旋' : '星光未熄', result(r, p, state()), true)
        play(p.stars ? 'chest' : 'hurt')
      } else {
        paint()
        if (r.phase === 'play' && r.power === L.capacity(r)) feedback.push('可放技能')
        $('previewLine').textContent = feedback.join(' · ')
        if (e.sources)
          e.sources.forEach((j, k) => {
            if (j !== k && !document.documentElement.classList.contains('quiet'))
              $('board').children[k].animate(
                [
                  { transform: 'translateY(' + (j < 0 ? -85 : (j - k) * 20) + '%)', opacity: 0.25 },
                  { transform: 'translateY(0)', opacity: 1 },
                ],
                { duration: 180, easing: 'ease-out' },
              )
          })
      }
    }
    timer = setTimeout(done, terminal ? 560 : spell ? 465 : 275)
  }
  function command(op, a) {
    const s = state(),
      v = s.voyage,
      r = v.run
    if (animating) return
    if (op === 'linkLeave') {
      close()
      reset()
      depart(false)
      return
    }
    if (op === 'linkAgain') {
      close()
      reset()
      depart(false)
      command('linkDock')
      return
    }
    if (op === 'linkDock' || op === 'linkPet') {
      s.auto = false
      if (r) {
        close()
        depart(true)
        paint()
        return
      }
      if (op === 'linkPet' && L.companions[a]) v.pet = +a
      commit()
      open('linkDock', '星链远征 · 选择旅伴', dock(s))
      return
    }
    if (op === 'linkReplay') {
      close()
      command('linkStart', a)
      return
    }
    if (op === 'linkStart') {
      if (!L.embark(s, a === '1', dateKey())) return
      close()
      depart(true)
      play('skill')
      commit()
      paint()
      return
    }
    if (!r) return
    if (op === 'linkHint') hint()
    if (op === 'linkHelp')
      open(
        'linkHelp',
        '连线与战斗',
        help(r) + group(btn('linkAbort', '放弃本局'), btn('close', '继续远征', 'gold')),
      )
    if (op === 'linkAbort')
      open(
        'linkAbort',
        '放弃本次远征？',
        '<p>本局奖励将无法领取，已获得的羁绊不受影响。</p>' +
          group(btn('close', '继续远征', 'gold'), btn('linkDiscard', '确认放弃', 'danger')),
      )
    if (op === 'linkDiscard' && r.phase === 'play') {
      v.run = null
      commit()
      command('linkLeave')
      return
    }
    if (op === 'linkCast') perform(true)
    if (op === 'linkBank' && r.phase === 'camp') finish(r, true)
    if ((op === 'linkBoon' && L.chooseBoon(r, +a)) || (op === 'linkBoss' && L.proceed(r))) {
      close()
      commit()
      play('skill')
      paint()
    }
  }
  return { command, reset }
}
