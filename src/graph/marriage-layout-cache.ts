export interface CachedComponentOrder {
  parent: string
  children: string[]
}

const databaseName = 'stammbaum-layout-cache'
const storeName = 'marriage-layouts'
const cacheVersion = 'greedy-global-best-spouses-under-parents-v2'

let databasePromise: Promise<IDBDatabase | null> | undefined

const openDatabase = (): Promise<IDBDatabase | null> => {
  if (databasePromise) return databasePromise

  databasePromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null)
      return
    }

    try {
      const request = indexedDB.open(databaseName, 1)
      request.onupgradeneeded = () => {
        const database = request.result
        if (!database.objectStoreNames.contains(storeName)) {
          database.createObjectStore(storeName)
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
      request.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })

  return databasePromise
}

export const marriageLayoutCacheKey = async (graphSignature: string) => {
  let digest = graphSignature

  try {
    if (globalThis.crypto?.subtle) {
      const input = new TextEncoder().encode(graphSignature)
      const hash = await globalThis.crypto.subtle.digest('SHA-256', input)
      digest = [...new Uint8Array(hash)]
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('')
    }
  } catch {
    // The full structural signature remains a collision-free fallback key.
  }

  return `${cacheVersion}:${digest}`
}

export const readMarriageLayoutCache = async (
  key: string,
): Promise<CachedComponentOrder[] | null> => {
  const database = await openDatabase()
  if (!database) return null

  return new Promise((resolve) => {
    try {
      const transaction = database.transaction(storeName, 'readonly')
      const request = transaction.objectStore(storeName).get(key)
      request.onsuccess = () => {
        const value: unknown = request.result
        if (!Array.isArray(value)) {
          resolve(null)
          return
        }
        resolve(value as CachedComponentOrder[])
      }
      request.onerror = () => resolve(null)
      transaction.onerror = () => resolve(null)
      transaction.onabort = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export const writeMarriageLayoutCache = async (
  key: string,
  orders: CachedComponentOrder[],
) => {
  const database = await openDatabase()
  if (!database) return

  await new Promise<void>((resolve) => {
    try {
      const transaction = database.transaction(storeName, 'readwrite')
      transaction.objectStore(storeName).put(orders, key)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => resolve()
      transaction.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}
