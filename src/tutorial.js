// A checkpoint lives in the active save, so a guest cannot silence another character's coach.
export const lessons = [
  [
    'forge',
    '.shard',
    '点晶石，锻造第一件装备',
    '点晶石可以锻造。长按等指针进入金色区间再松手，能让传说以下装备提升一品。滑出按钮松手可取消。换装后未受保护的旧装备会被炼化。',
    'crystal',
  ],
  [
    'duet',
    '#duet b',
    '点小龙娘，双环重合再点',
    '点角色开始。光圈重合、文字变金时再按，每轮三拍。每一拍只判第一次，连中三拍额外得一枚星晶。',
    'hero_run',
  ],
  [
    'link',
    '[data-do="linkDock"]',
    '去星链远征，划过同色星石',
    '选旅伴后沿着数字划过五颗星石。红焰强攻、蓝盾防御、金星蓄能、紫星万能。等敌人亮红色预警再按弱点连线打断。',
    'bond_drake',
  ],
  [
    'battle',
    '[data-do="abyss"]',
    '去星界征战，点金环追击',
    '在星界征战中任选一场。拖动走位，轻点金环中的敌人或右侧追击键，双环合拢时能打断预警，连续命中三次会引发星爆。电脑可按 E。',
    'mob_bat',
  ],
]
export const firstLesson = (mask) => lessons.findIndex((_, i) => !(mask & (1 << i)))
export function createTutorial({ state, canShow, commit, open, close, home, notify }) {
  const $ = (id) => document.getElementById(id)
  const strip = $('tutorial'),
    text = $('tutTitle'),
    first = $('guideTip')
  let focus = null,
    practice = -1,
    showing = -1
  function hide() {
    strip.hidden = first.hidden = true
    focus?.classList.remove('lesson-focus')
    focus = null
    showing = -1
  }
  function reset() {
    practice = -1
    hide()
  }
  function sync() {
    const s = state(),
      i = practice >= 0 ? practice : s.coach.hidden ? -1 : firstLesson(s.coach.mask)
    if (i < 0 || !canShow() || $('duet').classList.contains('playing')) {
      if (showing !== -1) hide()
      return
    }
    const caption =
      i === 0 && s.pending.length
        ? '点晶石，处理刚才的装备'
        : i === 0 && !s.crystals
          ? '打开巡游收益，补充星晶'
          : i === 1 && s.pulseReady > Date.now()
            ? '合击恢复中，先试试远征'
            : lessons[i][2]
    const selector =
      i === 0 && !s.crystals && !s.pending.length
        ? '[data-do="offline"]'
        : i === 1 && s.pulseReady > Date.now()
          ? '[data-do="linkDock"]'
          : lessons[i][1]
    const target = document.querySelector(selector)
    if (i === showing && target === focus && caption === text.textContent) return
    hide()
    showing = i
    focus = target
    focus?.classList.add('lesson-focus')
    strip.hidden = false
    strip.dataset.step = lessons[i][0]
    first.hidden = i !== 0
    $('tutStep').textContent = practice >= 0 ? '练习' : i + 1 + '/4'
    text.textContent = caption
    if (i === 0) first.textContent = caption
  }
  function note(id) {
    const s = state(),
      i = lessons.findIndex((row) => row[0] === id)
    if (i < 0) return
    const before = s.coach.mask
    s.coach.mask |= 1 << i
    if (practice === i) practice = -1
    sync()
    if (!s.coach.hidden && before !== 15 && s.coach.mask === 15)
      notify('四项练习达成 · 到成就领启程礼')
  }
  function skip() {
    if (practice === -1) state().coach.hidden = true
    reset()
    commit()
    notify('可在设置里查看新手手册')
  }
  function handbook() {
    open(
      'tutorial',
      '铃羽的冒险手册',
      lessons
        .map(
          ([key, _, caption, help, art], i) =>
            `<div class="card lesson"><img class="thumb" alt="" src="assets/${art}.webp"><div><b>${['星晶锻造', '星律合击', '星链远征', '星界追击'][i]}</b><small>${state().coach.mask & (1 << i) ? '已掌握' : '待尝试'}</small></div><p>${help}</p><button class="btn" data-do="coach:${i}">去练习</button></div>`,
        )
        .join('') + '<p>四项都试过后，可在「成就」领取启程礼。跳过提示也能完成。</p>',
    )
  }
  function train(i) {
    if (!lessons[i]) return
    close()
    home()
    practice = i
    sync()
  }
  return { sync, reset, note, skip, handbook, train }
}
