// Mirror encrypted envelopes, never clear account credentials or game state.
// IndexedDB is optional. Private contexts can deny it, so the synchronous
// localStorage copy remains the durable pagehide path.
let opening
function database() {
  if (!globalThis.indexedDB) return Promise.resolve(null)
  if (!opening)
    opening = new Promise((resolve) => {
      const req = indexedDB.open('astral-dragon-vault', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('profiles')
      req.onsuccess = () => resolve(req.result)
      req.onerror = req.onblocked = () => resolve(null)
    }).catch(() => null)
  return opening
}
export async function mirror(id) {
  try {
    const db = await database()
    if (!db) return null
    return await new Promise((resolve) => {
      const r = db.transaction('profiles').objectStore('profiles').get(id)
      r.onsuccess = () => resolve(r.result?.raw || null)
      r.onerror = () => resolve(null)
    })
  } catch {
    return null
  }
}
export async function recordCopy(id, raw, revision, snapshot) {
  try {
    const db = await database()
    if (!db) return false
    return await new Promise((resolve) => {
      const tx = db.transaction('profiles', 'readwrite'),
        store = tx.objectStore('profiles'),
        req = store.get(id)
      req.onsuccess = () => {
        const prev = req.result
        if (prev?.revision > revision) return
        const history = prev?.history || []
        const now = Date.now()
        if (snapshot || !history.length || now - history[0].at >= 300000) {
          const value = snapshot || raw
          if (history[0]?.raw !== value) history.unshift({ at: now, raw: value })
          history.length = Math.min(12, history.length)
        }
        store.put({ raw, revision, history }, id)
      }
      tx.oncomplete = () => resolve(true)
      tx.onabort = tx.onerror = () => resolve(false)
    })
  } catch {
    return false
  }
}
export async function historyFor(id) {
  try {
    const db = await database()
    if (!db) return []
    return await new Promise((resolve) => {
      const r = db.transaction('profiles').objectStore('profiles').get(id)
      r.onsuccess = () => resolve(r.result?.history || [])
      r.onerror = () => resolve([])
    })
  } catch {
    return []
  }
}
export async function restoreMissing() {
  try {
    const db = await database()
    if (!db) return
    await new Promise((resolve) => {
      const req = db.transaction('profiles').objectStore('profiles').openCursor()
      req.onsuccess = () => {
        const cursor = req.result
        if (!cursor) {
          resolve()
          return
        }
        try {
          if (
            cursor.key.startsWith('astral-dragon.account.v1:') &&
            localStorage.getItem(cursor.key) === null
          )
            localStorage.setItem(cursor.key, cursor.value.raw)
        } catch {}
        cursor.continue()
      }
      req.onerror = () => resolve()
    })
  } catch {}
}
