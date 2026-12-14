import { restoreMissing } from './vault.js'
import {
  names,
  readRecord,
  signIn,
  rememberedName,
  rememberSession,
  forgetSession,
  resumeRemembered,
} from './accounts.js'
import { SAVE_KEY, load } from './save.js'
import { qr } from './vendor.js'
const $ = (id) => document.getElementById(id)
let registering = false,
  backup = null,
  working = false,
  enter,
  deferredInstall = null
const isLocalHost = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const isStandalone = () => {
  try {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  } catch {
    return false
  }
}
const isTouchPhone = () => {
  try {
    return (
      matchMedia('(pointer: coarse)').matches ||
      (navigator.maxTouchPoints > 0 && innerWidth <= 900)
    )
  } catch {
    return false
  }
}
function phoneLabel() {
  if (!isLocalHost() && location.protocol === 'https:' && isTouchPhone())
    return isStandalone() ? '应用与备份' : '安装到手机'
  return '手机扫码游玩'
}
function refreshPhoneButton() {
  const el = $('mobileHelp')
  if (el) el.textContent = phoneLabel()
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredInstall = e
})
window.addEventListener('appinstalled', () => {
  deferredInstall = null
  refreshPhoneButton()
  if ($('phoneDialog')?.open) $('phoneDialog').close()
})
const hasGuest = () => {
  try {
    return !!localStorage.getItem(SAVE_KEY)
  } catch {
    return false
  }
}
function error(text) {
  $('authError').hidden = !text
  $('authError').textContent = text
}
function refreshGateExtras() {
  const saved = !registering && !backup ? rememberedName() : ''
  $('resumeBox').hidden = !saved
  $('resumeName').textContent = saved
  document.querySelector('.gate').classList.toggle('has-resume', !!saved)
  const guest = hasGuest()
  $('guest').textContent = guest ? '继续游客进度' : '一键开始（游客）'
  $('guestHint').textContent = guest
    ? '本机已有游客存档，点击继续'
    : '先体验，进度可稍后绑定账号'
  refreshPhoneButton()
}
function mode(create) {
  registering = create
  backup = null
  error('')
  $('knownAccounts').hidden = true
  $('registerTab').setAttribute('aria-pressed', String(create))
  $('loginTab').setAttribute('aria-pressed', String(!create))
  $('newAccount').hidden = !create
  $('username').readOnly = false
  $('localList').hidden = create || !names().length
  $('copyOption').hidden = !hasGuest()
  $('copyGuest').checked = false
  $('password').placeholder = create ? '设置密码，至少 8 个字符' : '输入密码'
  $('password').autocomplete = create ? 'new-password' : 'current-password'
  $('repeat').required = create
  $('password').value = $('repeat').value = ''
  $('signIn').textContent = create ? '注册并进入' : '登录游戏'
  $('localTip').textContent = create
    ? '请使用独立密码；密码丢失后无法找回。共用设备可取消“本机记住登录”。'
    : '账号与进度仅保存在当前浏览器；换设备前请先导出备份。'
  showPassword(false)
  refreshGateExtras()
}
function showPassword(visible) {
  $('password').type = $('repeat').type = visible ? 'text' : 'password'
  $('reveal').setAttribute('aria-label', visible ? '隐藏密码' : '显示密码')
  $('reveal').classList.toggle('shown', visible)
}
export function showGate(name = '') {
  $('access').reset()
  $('username').value = name
  mode(false)
  $('app').hidden = true
  $('welcome').hidden = false
  $('welcome').scrollTop = 0
}
function launch(session, state) {
  $('access').reset()
  $('backupInput').value = ''
  backup = null
  $('welcome').hidden = true
  $('app').hidden = false
  enter(session, state)
}
export function initGate(onEnter) {
  enter = onEnter
  $('loginTab').onclick = () => mode(false)
  $('registerTab').onclick = () => {
    mode(true)
    $('username').value = ''
  }
  $('guest').onclick = () => {
    if (!working) launch(null, load())
  }
  $('resumeBtn').onclick = async () => {
    if (working) return
    const submit = $('signIn'),
      original = submit.textContent
    working = true
    error('')
    submit.textContent = '正在继续…'
    document.querySelector('.gate').inert = true
    try {
      const { session, state } = await resumeRemembered()
      launch(session, state)
    } catch (e) {
      error(e.message || '本机登录信息已失效，请重新输入密码。')
      refreshGateExtras()
    } finally {
      working = false
      submit.textContent = original
      document.querySelector('.gate').inert = false
    }
  }
  $('reveal').onclick = () => showPassword($('password').type === 'password')
  $('localList').onclick = () => {
    const list = $('knownAccounts')
    list.replaceChildren()
    for (const name of names()) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = name
      btn.onclick = () => {
        $('username').value = name
        list.hidden = true
        $('password').value = ''
        $('password').focus()
      }
      list.append(btn)
    }
    list.hidden = !list.hidden
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#localList')) $('knownAccounts').hidden = true
  })
  $('restore').onclick = () => $('backupInput').click()
  $('backupInput').onchange = async () => {
    const file = $('backupInput').files[0]
    if (!file) return
    mode(false)
    try {
      if (file.size > 150000) throw Error('请选择账号备份 JSON 文件。')
      const raw = await file.text()
      const record = readRecord(raw)
      backup = raw
      $('username').value = record.name
      $('username').readOnly = true
      $('localList').hidden = true
      $('signIn').textContent = '解锁并导入'
      $('localTip').textContent = '请输入该备份的原密码。点“账号登录”可取消。'
    } catch (e) {
      error(e.message)
    }
    $('backupInput').value = ''
    refreshGateExtras()
  }
  $('access').onsubmit = async (e) => {
    e.preventDefault()
    if (working) return
    const password = $('password').value
    if (registering && password !== $('repeat').value) {
      error('两次密码不一致。')
      return
    }
    const submit = $('signIn'),
      original = submit.textContent
    working = true
    error('')
    submit.textContent = '正在解锁…'
    document.querySelector('.gate').inert = true
    try {
      const { session, state } = await signIn({
        username: $('username').value,
        password,
        register: registering,
        initial: registering && $('copyGuest').checked ? load : null,
        backup,
      })
      if ($('rememberDevice').checked) rememberSession(session)
      else forgetSession()
      launch(session, state)
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.name === 'SecurityError')
        error('无法写入本机存档，请检查浏览器存储权限和可用空间。')
      else error(e.message)
    } finally {
      working = false
      submit.textContent = original
      document.querySelector('.gate').inert = false
    }
  }
  $('signIn').disabled = false
  $('mobileHelp').onclick = phoneHelp
  $('closePhone').onclick = () => $('phoneDialog').close()
  showGate()
  restoreMissing().then(() => {
    refreshGateExtras()
    if (!registering && !backup) $('localList').hidden = !names().length
  })
}
function localAddresses() {
  const fromLauncher = new URLSearchParams(location.hash.slice(1)).getAll('lan')
  return fromLauncher.filter(
    (ip) =>
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) &&
      ip.split('.').length === 4 &&
      ip.split('.').every((n) => /^\d{1,3}$/.test(n) && +n < 256),
  )
}
export function phoneHelp() {
  const local = isLocalHost()
  const https = location.protocol === 'https:'
  const touch = isTouchPhone()
  const standalone = isStandalone()
  const heading = $('phoneHeading'),
    guide = $('connectGuide'),
    qrView = $('qrView'),
    qrURL = $('qrURL'),
    next = $('nextIP'),
    tips = $('phoneTips')

  function reset() {
    qrView.replaceChildren()
    qrURL.textContent = ''
    next.hidden = true
    next.onclick = null
    tips.textContent = ''
  }
  function showQr(urls) {
    let i = 0
    function render() {
      qrView.replaceChildren()
      qrURL.textContent = urls[i] || ''
      if (urls[i]) {
        const code = qr(0, 'M')
        code.addData(urls[i])
        code.make()
        const image = document.createElement('img')
        image.alt = '手机访问二维码'
        image.src = code.createDataURL(6, 24)
        qrView.append(image)
      }
    }
    next.hidden = urls.length < 2
    next.onclick = () => {
      i = (i + 1) % urls.length
      render()
    }
    render()
  }
  function setupInstall() {
    heading.textContent = standalone ? '已安装到手机' : '安装到手机'
    if (standalone) {
      guide.textContent =
        '你正在从主屏幕运行小龙娘，可以离线游玩。换手机或重新安装前，请先导出账号备份。'
      tips.textContent =
        'iPhone 的主屏幕应用与 Safari 数据分开保存；删除图标前务必先导出备份。更新后若仍是旧版，请完全关闭应用再打开。'
      return
    }
    guide.textContent = deferredInstall
      ? '把小龙娘安装到主屏幕，像 App 一样打开，离线也能玩。'
      : '把小龙娘添加到主屏幕，像 App 一样打开，离线也能玩。'
    if (deferredInstall) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'btn gold wide'
      button.textContent = '立即安装到主屏幕'
      button.onclick = async () => {
        const promptEvent = deferredInstall
        if (!promptEvent) return
        deferredInstall = null
        try {
          await promptEvent.prompt()
          const choice = await promptEvent.userChoice
          if (choice?.outcome === 'accepted') {
            $('phoneDialog').close()
            $('localTip').textContent = '已安装到主屏幕，请从主屏幕打开并导入账号备份。'
            return
          }
        } catch {}
        if ($('phoneDialog').open) setupInstall()
      }
      qrView.append(button)
    }
    tips.textContent =
      '⚠ 如果已经在浏览器里玩过：先回到「设置 → 导出账号备份」，安装后再导入。\niPhone 的 Safari 与主屏幕应用数据分开保存。\nSafari：底部「分享」→「添加到主屏幕」。\n安卓 Chrome：菜单 →「安装应用」或「添加到主屏幕」。'
  }

  reset()
  if (local) {
    const urls = localAddresses().map(
      (ip) => location.origin.replace(location.hostname, ip) + location.pathname,
    )
    heading.textContent = '手机扫码游玩'
    guide.textContent = urls.length
      ? '电脑与手机连接同一个 Wi-Fi，保持启动窗口打开，用手机相机扫码。'
      : '请用启动游戏网站.cmd 打开游戏。也可以在手机浏览器输入启动窗口打印的局域网网址。'
    tips.textContent = '局域网地址需要电脑在线。请只在可信网络使用。'
    showQr(urls)
  } else if (!https) {
    if (touch) {
      heading.textContent = '局域网游玩'
      guide.textContent =
        '当前是局域网 HTTP 地址：可以保持电脑在线直接玩，但不能离线缓存或安装到主屏幕。'
      tips.textContent =
        '请只在可信网络使用。想离线玩或安装到主屏幕，请使用 HTTPS 固定网址（例如 GitHub Pages）。'
    } else {
      const url = location.origin + location.pathname
      heading.textContent = '手机扫码游玩'
      guide.textContent =
        '手机与电脑连接同一个 Wi-Fi，用手机相机扫码；手机需能访问这个局域网地址。'
      tips.textContent = '局域网地址需要电脑在线。请只在可信网络使用。'
      showQr([url])
    }
  } else if (touch) {
    setupInstall()
  } else {
    heading.textContent = '手机扫码游玩'
    guide.textContent = '用手机相机扫码，在手机浏览器中打开；打开后可添加到主屏幕。'
    tips.textContent =
      '如果已经在电脑浏览器里玩过，请先在游戏「设置」导出账号备份；在手机上导入后再安装到主屏幕（iPhone 上两者数据分开）。'
    showQr([location.origin + location.pathname])
  }
  $('phoneDialog').showModal()
}
