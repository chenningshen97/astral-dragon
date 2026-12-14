// No remote identity service. One authenticated, encrypted save per local profile.
// WebCrypto handles PBKDF2 on HTTPS. The local bundle also works on LAN HTTP.
import { seal, pbkdf2Async, sha256 } from './vendor.js'
import { accrue, fresh, validate } from './save.js'

const prefix = 'astral-dragon.account.v1:'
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

export async function signIn({ username, password, register = false, initial = null, backup = null }) {
  const name = accountName(username)
  if (!password || !password.trim()) throw Error('请输入密码。')
  if (password.length > 128 || (register && password.length < 8)) throw Error('密码需要 8～128 个字符。')
  const id = storageKey(name),
    raw = localStorage.getItem(id)
  if ((register || backup) && raw !== null) throw Error('该账号已在本机存在，请登录或改用其他名称。')
  if (!register && !backup && raw === null) throw Error('本机没有该账号，请先注册或导入账号备份。')
  const record = register ? null : readRecord(backup || raw)
  if (record && storageKey(record.name) !== id) throw Error('账号与备份不一致。')
  const salt = record ? from64(record.salt) : random(16)
  const key = await derive(password, salt)
  try {
    const session = { id, name: record?.name || name, key, salt, previous: raw }
    let state
    if (record) {
      try {
        const unlocked = seal(key, from64(record.nonce), bytes(prefix + record.name)).decrypt(
          from64(record.data),
        )
        state = validate(JSON.parse(new TextDecoder().decode(unlocked)))
      } catch {
        throw Error('密码错误或存档受损，请重试。')
      }
      accrue(state)
    } else state = initial ? validate(initial()) : fresh()
    state.auto = false
    persistProfile(session, state)
    return { session, state }
  } catch (error) {
    key.fill(0)
    throw error
  }
}
export function persistProfile(session, state) {
  const { id, key, name, salt } = session
  if (localStorage.getItem(id) !== session.previous) throw Error('此账号在其他页面已更新，请重新登录。')
  state.lastSavedAt = Date.now()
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
  session.previous = raw
}
export function downloadBackup(session) {
  const url = URL.createObjectURL(new Blob([session.previous], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'astral-' + session.name + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
