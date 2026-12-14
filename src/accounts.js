// No remote identity service. One authenticated, encrypted save per local profile.
// WebCrypto handles PBKDF2 on HTTPS. The local bundle also works on LAN HTTP.
import { seal, pbkdf2Async, sha256 } from './vendor.js'
import { mirror, recordCopy, historyFor } from './vault.js'
import { accrue, fresh, validate } from './save.js'

const prefix = 'astral-dragon.account.v1:'
const resumeStore = 'astral-dragon.resume.v1'
const backupPrefix = 'astral-dragon.backup.v1:'
const rounds = 600000
const utf8 = new TextEncoder()
const bytes = (str) => utf8.encode(str)
const random = (n) => crypto.getRandomValues(new Uint8Array(n))
const to64 = (buf) => btoa(Array.from(buf, (x) => String.fromCharCode(x)).join(''))
const from64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0))
const storageKey = (name) => prefix + name.toLowerCase()

export function accountName(raw) {
  const name = String(raw).trim().normalize('NFKC')
  if (!/^[\p{L}\p{N}_-]{1,20}$/u.test(name) || name === '游客')
    throw Error('账号请用 1～20 个汉字、字母、数字、下划线或短横线，不能叫“游客”。')
  return name
}
export function names() {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .flatMap((k) => {
        try {
          return [readRecord(localStorage.getItem(k)).name]
        } catch {
          return []
        }
      })
      .sort()
  } catch {
    return []
  }
}
async function derive(password, salt) {
  const input = bytes(password)
  try {
    if (globalThis.crypto?.subtle) {
      const key = await crypto.subtle.importKey('raw', input, 'PBKDF2', false, ['deriveBits'])
      return new Uint8Array(
        await crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt, iterations: rounds, hash: 'SHA-256' },
          key,
          256,
        ),
      )
    }
    return await pbkdf2Async(sha256, input, salt, { c: rounds, dkLen: 32, asyncTick: 12 })
  } finally {
    input.fill(0)
  }
}
// Opt-in "remember this device": stores the derived unlock key so the welcome
// screen can offer one-tap resume. Explicit logout clears it.
function remembered() {
  try {
    const raw = localStorage.getItem(resumeStore)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (
      !data ||
      typeof data.id !== 'string' ||
      typeof data.name !== 'string' ||
      typeof data.key !== 'string' ||
      data.id !== storageKey(data.name) ||
      accountName(data.name) !== data.name
    )
      return null
    const key = from64(data.key)
    if (key.length !== 32) return null
    return { id: data.id, name: data.name, key }
  } catch {
    return null
  }
}
export function rememberedName() {
  const saved = remembered()
  if (!saved) return ''
  saved.key.fill(0)
  return saved.name
}
export function rememberSession(session) {
  try {
    localStorage.setItem(
      resumeStore,
      JSON.stringify({ id: session.id, name: session.name, key: to64(session.key) }),
    )
    return true
  } catch {
    return false
  }
}
export function forgetSession() {
  try {
    localStorage.removeItem(resumeStore)
  } catch {}
}
export function readRecord(raw) {
  try {
    if (typeof raw !== 'string' || raw.length > 150000) throw Error()
    const obj = JSON.parse(raw)
    if (
      obj.format !== 'astral-local-1' ||
      typeof obj.name !== 'string' ||
      accountName(obj.name) !== obj.name ||
      from64(obj.salt).length !== 16 ||
      from64(obj.nonce).length !== 24 ||
      from64(obj.data).length < 16
    )
      throw Error()
    return obj
  } catch {
    throw Error('账号备份格式无效，原存档未变动。')
  }
}

function unlockState(record, key) {
  const unlocked = seal(key, from64(record.nonce), bytes(prefix + record.name)).decrypt(
    from64(record.data),
  )
  return validate(JSON.parse(new TextDecoder().decode(unlocked)))
}
export async function checkpoints(session) {
  const list = await historyFor(session.id)
  const result = []
  for (const { raw } of list) {
    try {
      const record = readRecord(raw)
      if (record.name === session.name) result.push(unlockState(record, session.key))
    } catch {}
  }
  return result
}
export async function signIn({ username, password, register = false, initial = null, backup = null }) {
  const name = accountName(username)
  if (!password || !password.trim()) throw Error('请输入密码。')
  if (password.length > 128 || (register && password.length < 8)) throw Error('密码需要 8～128 个字符。')
  const id = storageKey(name),
    copy = await mirror(id),
    raw = localStorage.getItem(id)
  if ((register || backup) && (raw !== null || copy !== null))
    throw Error('该账号已在本机存在，请登录或改用其他名称。')
  if (!register && !backup && raw === null && !copy)
    throw Error('本机没有该账号，请先注册或导入账号备份。')
  let session, state
  const candidates = register
    ? [null]
    : backup
      ? [backup]
      : [...new Set([raw, copy].filter((v) => v !== null))]
  const keys = new Map()
  try {
    for (const candidate of candidates) {
      let record
      if (!register) {
        try {
          record = readRecord(candidate)
        } catch {
          continue
        }
        if (storageKey(record.name) !== id) continue
      }
      const salt = record ? from64(record.salt) : random(16)
      const tag = to64(salt)
      if (!keys.has(tag)) keys.set(tag, await derive(password, salt))
      const key = keys.get(tag)
      let data
      if (record) {
        try {
          data = unlockState(record, key)
        } catch {
          continue
        }
      } else data = initial ? validate(initial()) : fresh()
      const rev =
        Number.isSafeInteger(data.revision) &&
        data.revision >= 0 &&
        data.revision < Number.MAX_SAFE_INTEGER - 1
          ? data.revision
          : 0
      if (session && rev <= session.revision) continue
      state = data
      session = {
        id,
        name: record?.name || name,
        key,
        salt,
        previous: raw,
        revision: rev,
        recovered: !backup && !register && candidate !== raw,
        checkpoint: candidate,
      }
    }
    if (!session) throw Error('密码错误或存档受损，已保留原文件。')
    if (!register) accrue(state)
    state.auto = false
    persistProfile(session, state)
    return { session, state }
  } catch (e) {
    session = null
    throw e
  } finally {
    for (const key of keys.values()) if (key !== session?.key) key.fill(0)
  }
}
export async function resumeRemembered() {
  const saved = remembered()
  if (!saved) throw Error('没有可继续的本机登录，请重新输入密码。')
  try {
    const raw = localStorage.getItem(saved.id),
      copy = await mirror(saved.id)
    const candidates = [...new Set([raw, copy].filter((v) => v !== null))]
    let session, state
    for (const candidate of candidates) {
      try {
        const record = readRecord(candidate)
        if (record.name !== saved.name || storageKey(record.name) !== saved.id) continue
        const data = unlockState(record, saved.key)
        const rev =
          Number.isSafeInteger(data.revision) &&
          data.revision >= 0 &&
          data.revision < Number.MAX_SAFE_INTEGER - 1
            ? data.revision
            : 0
        if (session && rev <= session.revision) continue
        state = data
        session = {
          id: saved.id,
          name: record.name,
          key: saved.key,
          salt: from64(record.salt),
          previous: raw,
          revision: rev,
          recovered: !raw || candidate !== raw,
          checkpoint: candidate,
        }
      } catch {}
    }
    if (!session) throw Error('本机登录信息已失效，请重新输入密码。')
    accrue(state)
    state.auto = false
    persistProfile(session, state)
    return { session, state }
  } catch (e) {
    saved.key.fill(0)
    forgetSession()
    throw e
  }
}
export function persistProfile(session, state) {
  const { id, key, name, salt } = session
  if (localStorage.getItem(id) !== session.previous)
    throw Error('此账号已在其他页面更新。本页已暂停保存，请导出存档码或重新登录。')
  state.lastSavedAt = Date.now()
  state.revision = ++session.revision
  const nonce = random(24)
  const data = seal(key, nonce, bytes(prefix + name)).encrypt(bytes(JSON.stringify(state)))
  const raw = JSON.stringify({
    format: 'astral-local-1',
    name,
    salt: to64(salt),
    nonce: to64(nonce),
    data: to64(data),
  })
  localStorage.setItem(id, raw)
  if (localStorage.getItem(id) !== raw) throw Error('未能核验存档，请导出存档码')
  session.previous = raw
  session.mirroring = recordCopy(id, raw, state.revision, session.checkpoint)
  session.checkpoint = null
}
function backupStamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return (
    d.getFullYear() +
    p(d.getMonth() + 1) +
    p(d.getDate()) +
    '-' +
    p(d.getHours()) +
    p(d.getMinutes())
  )
}
function backupName(session) {
  return 'astral-' + session.name + '-' + backupStamp() + '.json'
}
export function backupFile(session) {
  return new File([session.previous], backupName(session), { type: 'application/json' })
}
export function canShareBackup() {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [backupFile({ name: '玩家', previous: '{}' })] })
    )
  } catch {
    return false
  }
}
export function backupTime(session) {
  try {
    const at = Number(localStorage.getItem(backupPrefix + session.id))
    return Number.isFinite(at) && at > 0 ? at : 0
  } catch {
    return 0
  }
}
export function markBackup(session) {
  try {
    localStorage.setItem(backupPrefix + session.id, String(Date.now()))
  } catch {}
}
export function downloadBackup(session) {
  const url = URL.createObjectURL(new Blob([session.previous], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = backupName(session)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
