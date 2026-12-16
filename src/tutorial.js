// First-run guided tour. A small coach card highlights one real control at a
// time; the tour never blocks the highlighted control and hides whenever a
// modal, battle or the star-link board is on screen.
export const TUTORIAL_KEY = 'astral-dragon.tutorial.v1'

const STEPS = [
  {
    id: 'welcome',
    title: '欢迎来到星链之约',
    body:
      '<p>花半分钟认识三件事，之后就能自己探索：</p>' +
      '<ul class="tut-list">' +
      '<li><b>敲星晶</b>：轻点锻造装备；长按蓄力，指针进金色区松手可精锻。</li>' +
      '<li><b>星律合击</b>：双环重合、提示变金色时轻点，三连中额外得 1 星晶。</li>' +
      '<li><b>星链远征</b>：连三颗同色星石出招，三战一局的连线玩法。</li>' +
      '</ul>',
  },
  {
    id: 'forge',
    title: '先敲一件装备',
    target: '.shard',
    placement: 'top',
    body:
      '<p>点一下 <b>敲碎星晶</b>，消耗 1 星晶锻造一件装备。</p>' +
      '<p><b>长按</b>会进入精锻：指针滑进金色区间时松手，传说以下装备升一品；手指滑出按钮可取消。</p>' +
      '<p>弹窗里可以对比新旧装备，选「一键换装」或「存入背包」。</p>' +
      '<p class="tut-hint">试一次，或点「下一步」继续。</p>',
  },
  {
    id: 'duet',
    title: '星律合击：跟着光环点三拍',
    target: '#duet b',
    placement: 'top',
    body:
      '<p>点「轻点合击」开始。两个光环重合、文字变金色时点一下，一共三拍。</p>' +
      '<p>三连中额外得 <b>1 星晶</b>；20 秒冷却。没踩准也别急，等下一次提示。</p>' +
      '<p class="tut-hint">试一次，或点「下一步」继续。</p>',
  },
  {
    id: 'link',
    title: '星链远征：连三颗同色星石',
    target: '[data-do="linkDock"]',
    placement: 'top',
    body:
      '<p>点底部 <b>星链远征</b>，选旅伴出发。横、竖、斜都能连，连满 3 颗松手出招。</p>' +
      '<ul class="tut-list">' +
      '<li><b>红焰</b> 强攻，<b>蓝盾</b> 叠盾，<b>金星</b> 充能，<b>紫星</b> 万能。</li>' +
      '<li>红色「本回合出击」时，按弱点颜色连够数量可 <b>打断</b>。</li>' +
      '<li>能量满后点右下角伙伴技能，不耗回合。</li>' +
      '</ul>' +
      '<p class="tut-hint">第一次进入会带你走一遍；点「下一步」或直接去试试。</p>',
  },
  {
    id: 'abyss',
    title: '星界征战：推图、爬塔、讨伐',
    target: '[data-do="abyss"]',
    placement: 'bottom',
    body:
      '<p>点顶部 <b>星界征战</b>：星界主线 100 关拿渡劫星核和重铸石；镇魔塔、每日讨伐、定向星域也在这里。</p>' +
      '<p>装备页可以强化槽位、升阶重铸、萃取词条；渡劫突破需要星核并亲自动手。</p>' +
      '<p class="tut-hint">点进去看看，或点「下一步」完成教程。</p>',
  },
  {
    id: 'finish',
    title: '星途已启',
    body:
      '<p>你已经认识 <b>精锻、合击、星链远征</b> 三条主线。</p>' +
      '<ul class="tut-list">' +
      '<li>想变强：敲晶石 → 换装备 → 强化/重铸。</li>' +
      '<li>想拿资源：合击、远征、讨伐、星界主线。</li>' +
      '<li>存档只在本机：设置里可以导出账号备份，也能重看这份教程。</li>' +
      '</ul>' +
      '<p>祝星途顺利。</p>',
  },
]

const $ = (id) => document.getElementById(id)

export function createTutorial({
  getState,
  getView,
  isBlocked,
  isFresh,
  onChange,
  onFinish,
  onSkip,
}) {
  const root = $('tutorial'),
    card = $('tutCard'),
    spot = $('tutSpot'),
    shade = $('tutShade'),
    stepLabel = $('tutStep'),
    title = $('tutTitle'),
    body = $('tutBody'),
    dots = $('tutDots'),
    back = $('tutBack'),
    next = $('tutNext'),
    skip = $('tutSkip')
  let active = false,
    index = 0,
    poll = null,
    base = { forge: 0, pulses: 0, wins: 0, run: false },
    sawAbyss = false,
    rendered = -1,
    target = null

  const readState = () => {
    try {
      return localStorage.getItem(TUTORIAL_KEY)
    } catch {
      return '1'
    }
  }
  const markStarted = () => {
    try {
      if (readState() !== '1') localStorage.setItem(TUTORIAL_KEY, 'started')
    } catch {}
  }
  const markDone = () => {
    try {
      localStorage.setItem(TUTORIAL_KEY, '1')
    } catch {}
  }
  function clearPoll() {
    clearInterval(poll)
    poll = null
  }
  function setBaseline() {
    const s = getState()
    base = {
      forge: s.totals.forge,
      pulses: s.pulses,
      wins: s.voyage.wins,
      run: !!s.voyage.run,
    }
    sawAbyss = false
  }
  function renderDots() {
    dots.innerHTML = STEPS.map(
      (_, i) => `<i class="${i === index ? 'now' : i < index ? 'done' : ''}"></i>`,
    ).join('')
  }
  function positionSpot() {
    if (!target) return
    const r = target.getBoundingClientRect()
    const pad = 6
    const left = Math.max(2, r.left - pad),
      top = Math.max(2, r.top - pad),
      right = Math.min(innerWidth - 2, r.right + pad),
      bottom = Math.min(innerHeight - 2, r.bottom + pad)
    spot.style.left = left + 'px'
    spot.style.top = top + 'px'
    spot.style.width = Math.max(0, right - left) + 'px'
    spot.style.height = Math.max(0, bottom - top) + 'px'
  }
  // On wide screens the card can sit beside the target instead of covering it.
  function placeCard(step) {
    card.style.left = card.style.top = card.style.bottom = card.style.transform = ''
    if (!target) {
      card.className = 'pos-center'
      return
    }
    const r = target.getBoundingClientRect(),
      gap = 20,
      margin = 14,
      w = card.offsetWidth,
      h = card.offsetHeight
    const right = innerWidth - r.right,
      left = r.left
    if (innerWidth >= 760 && (right >= w + gap + margin || left >= w + gap + margin)) {
      card.className = 'pos-side'
      card.style.left =
        (right >= w + gap + margin ? r.right + gap : r.left - gap - w) + 'px'
      card.style.top =
        Math.max(margin, Math.min(innerHeight - h - margin, r.top + r.height / 2 - h / 2)) +
        'px'
      return
    }
    card.className = 'pos-' + (step.placement || 'top')
  }
  function render() {
    if (!active) return
    const step = STEPS[index]
    root.hidden = false
    root.dataset.step = step.id
    stepLabel.textContent = '新手教程 · ' + (index + 1) + ' / ' + STEPS.length
    title.textContent = step.title
    body.innerHTML = step.body
    renderDots()
    back.hidden = index === 0
    skip.hidden = index === STEPS.length - 1
    next.textContent =
      index === STEPS.length - 1 ? '完成教程' : index === 0 ? '开始教程' : '下一步'
    target = step.target ? document.querySelector(step.target) : null
    let found = false
    if (target) {
      const r = target.getBoundingClientRect()
      found = r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight
    }
    if (found) {
      root.classList.remove('centered')
      shade.hidden = true
      spot.hidden = false
      positionSpot()
      placeCard(step)
    } else {
      target = null
      root.classList.add('centered')
      shade.hidden = false
      spot.hidden = true
      placeCard(step)
    }
    rendered = index
  }
  function advance(nextIndex) {
    if (!active) return false
    setStep(nextIndex)
    if (isBlocked()) root.hidden = true
    else render()
    return true
  }
  function checkProgress() {
    if (!active || rendered !== index) return false
    const step = STEPS[index],
      s = getState()
    if (step.id === 'forge') {
      if (s.totals.forge > base.forge && !isBlocked()) return advance(index + 1)
    } else if (step.id === 'duet') {
      const button = $('duet')
      if (
        s.pulses > base.pulses &&
        button &&
        !button.classList.contains('playing') &&
        !isBlocked()
      )
        return advance(index + 1)
    } else if (step.id === 'link') {
      if ((!base.run && s.voyage.run) || s.voyage.wins > base.wins) return advance(index + 1)
    } else if (step.id === 'abyss') {
      if (getView() === 'abyss') sawAbyss = true
      else if (sawAbyss && getView() === 'home') return advance(index + 1)
    }
    return false
  }
  function sync() {
    if (!active) return
    checkProgress()
    if (isBlocked()) {
      root.hidden = true
      return
    }
    if (root.hidden || rendered !== index) render()
    else if (target) positionSpot()
  }
  function setStep(i) {
    index = Math.max(0, Math.min(STEPS.length - 1, i))
    setBaseline()
    rendered = -1
  }
  function start() {
    if (active) return
    active = true
    markStarted()
    stepLabel.textContent = ''
    root.hidden = true
    setStep(0)
    clearPoll()
    poll = setInterval(sync, 220)
    sync()
    onChange?.()
  }
  function stop(skipped) {
    if (!active) return
    active = false
    clearPoll()
    markDone()
    root.hidden = true
    target = null
    rendered = -1
    if (skipped) onSkip?.()
    else onFinish?.()
    onChange?.()
  }
  function reset() {
    active = false
    clearPoll()
    root.hidden = true
    target = null
    rendered = -1
  }
  function maybeAutoStart() {
    if (active || isBlocked()) return false
    const state = readState()
    if (state === '1') return false
    // 'started' means the player began the tour and reloaded/left mid-way.
    if (state !== 'started' && !isFresh()) return false
    start()
    return true
  }
  next.addEventListener('click', () => {
    if (!active) return
    if (index === STEPS.length - 1) stop(false)
    else advance(index + 1)
  })
  back.addEventListener('click', () => {
    if (active && index > 0) {
      setStep(index - 1)
      render()
    }
  })
  skip.addEventListener('click', () => {
    if (active) stop(true)
  })
  window.addEventListener('resize', () => {
    if (!active || root.hidden) return
    if (target) {
      positionSpot()
      placeCard(STEPS[index])
    } else sync()
  })
  return {
    start,
    sync,
    reset,
    maybeAutoStart,
    skip: () => {
      if (active) stop(true)
    },
    active: () => active,
  }
}
