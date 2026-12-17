const DB_NAME = 'mr-howard-pe-hub'
const DB_VERSION = 1

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('data')) db.createObjectStore('data')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function getLocal(key, fallback = null) {
  if (!('indexedDB' in window)) return fallback
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('data', 'readonly')
    const req = tx.objectStore('data').get(key)
    req.onsuccess = () => resolve(req.result ?? fallback)
    req.onerror = () => reject(req.error)
  })
}

export async function setLocal(key, value) {
  if (!('indexedDB' in window)) {
    localStorage.setItem(key, JSON.stringify(value))
    return
  }
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('data', 'readwrite')
    tx.objectStore('data').put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
