import { restoreMissing } from './vault.js'
import { names, readRecord, signIn } from './accounts.js'
import { SAVE_KEY, load } from './save.js'
import { qr } from './vendor.js'
const $ = (id) => document.getElementById(id)
let registering = false,
  backup = null,
  working = false,
  enter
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
    ? '请使用独立密码。密码丢失后无法找回。'
    : '账号与进度仅保存在当前浏览器'
  showPassword(false)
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
  $('guest').textContent = hasGuest() ? '继续游客进度' : '游客进入'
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
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const urls = local
    ? localAddresses().map((ip) => location.origin.replace(location.hostname, ip) + location.pathname)
    : [location.origin + location.pathname]
  let i = 0
  function render() {
    $('qrView').replaceChildren()
    $('qrURL').textContent = urls[i] || ''
    if (urls[i]) {
      const code = qr(0, 'M')
      code.addData(urls[i])
      code.make()
      const image = document.createElement('img')
      image.alt = '手机访问二维码'
      image.src = code.createDataURL(6, 24)
      $('qrView').append(image)
    }
  }
  $('nextIP').hidden = urls.length < 2
  $('nextIP').onclick = () => {
    i = (i + 1) % urls.length
    render()
  }
  $('connectGuide').textContent = local
    ? urls.length
      ? '电脑与手机连接同一个 Wi-Fi，保持启动窗口打开，用手机相机扫码。'
      : '请用启动游戏网站.cmd 打开游戏。也可以在手机浏览器输入启动窗口打印的局域网网址。'
    : '使用手机相机扫码，在系统浏览器中打开。'
  $('phoneTips').textContent =
    location.protocol === 'https:'
      ? 'iPhone 用 Safari 的「分享 → 添加到主屏幕」。安卓用 Chrome 菜单中的「安装应用」或「添加到主屏幕」。'
      : '局域网地址需要电脑在线。请只在可信网络使用。'
  render()
  $('phoneDialog').showModal()
}
