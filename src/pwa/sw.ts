/// <reference lib="webworker" />

/*
 * Service Worker: оболочка и кэш API.
 *
 * ВАЖНО про сборку (vite-plugin-pwa, injectManifest):
 *  - для service worker плагин собирает файл с `inlineDynamicImports`
 *    («codeSplitting: false»). Любой `import` между модулями воркера
 *    разворачивается в общий рантайм, и обработчики, зарегистрированные
 *    из импортированного модуля, теряются — воркер собирается, но
 *    подписки на `fetch`/`message`/`sync` не работают.
 *  - поэтому весь код воркера — один самодостаточный модуль, без
 *    относительных импортов и без bare-импортов workbox (workbox
 *    рантайм в ES-формате подгружается через importScripts).
 */

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>
  importScripts: (...urls: string[]) => void
}

declare const workbox: {
  precaching: {
    cleanupOutdatedCaches: () => void
    precacheAndRoute: (entries: Array<{ url: string; revision: string | null }>) => void
  }
  routing: {
    registerRoute: (match: unknown, strategy: unknown) => void
  }
  strategies: {
    NetworkFirst: new (options: {
      cacheName: string
      networkTimeoutSeconds: number
      plugins: unknown[]
    }) => unknown
  }
  expiration: {
    ExpirationPlugin: new (options: {
      maxEntries: number
      maxAgeSeconds: number
      purgeOnQuotaError: boolean
    }) => unknown
  }
}

interface QueuedEntry {
  id: string
  url: string
  method: string
  headers: Array<[string, string]>
  body: string
  createdAt: number
}

const DB_NAME = 'grasp-sw'
const DB_VERSION = 1
const OUTBOX = 'outbox'
const API_CACHE = 'grasp-api'
const TAG_REPLAY = 'grasp-replay'
const SESSION_SUFFIXES = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

const ORIGIN = self.location.origin
const CDN = 'https://storage.googleapis.com/workbox-cdn/releases/7.4.0'

let replaying: Promise<void> | null = null

/* ---------- Работа с кэшем и очередью ---------- */

function isApi(url: URL): boolean {
  return url.origin === ORIGIN && url.pathname.startsWith('/api/')
}

function isSession(url: URL): boolean {
  return SESSION_SUFFIXES.some((suffix) => url.pathname.endsWith(suffix))
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(OUTBOX)) db.createObjectStore(OUTBOX, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function withStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(OUTBOX, mode)
        const request = action(tx.objectStore(OUTBOX))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
        tx.oncomplete = () => db.close()
      }),
  )
}

function enqueue(entry: QueuedEntry): Promise<IDBValidKey> {
  return withStore('readwrite', (store) => store.put(entry))
}

function readQueue(): Promise<QueuedEntry[]> {
  return withStore<QueuedEntry[]>('readonly', (store) => store.getAll()).then((entries) =>
    entries.sort((a, b) => a.createdAt - b.createdAt),
  )
}

function dequeue(id: string): Promise<undefined> {
  return withStore<undefined>('readwrite', (store) => store.delete(id))
}

async function notifyPage(type: 'sync-outbox' | 'sync-done'): Promise<void> {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  for (const client of clients) client.postMessage({ type })
}

/* ---------- Синхронизация ---------- */

async function replayQueue(): Promise<void> {
  const entries = await readQueue()
  if (entries.length === 0) return

  await notifyPage('sync-outbox')

  for (const entry of entries) {
    try {
      const response = await fetch(entry.url, {
        method: entry.method,
        headers: new Headers(entry.headers),
        body: entry.body,
        credentials: 'same-origin',
      })

      /* 4xx повторять бессмысленно (валидация, права) — выбрасываем,
       * иначе очередь застрянет. 5xx и 401 ждут следующей попытки. */
      if (
        response.ok ||
        (response.status >= 400 && response.status < 500 && response.status !== 401)
      ) {
        await dequeue(entry.id)
      }
    } catch {
      break
    }
  }

  const left = await readQueue()
  if (left.length === 0) await notifyPage('sync-done')
}

function startReplay(): Promise<void> {
  replaying ??= replayQueue().finally(() => {
    replaying = null
  })
  return replaying
}

/* ---------- Инициализация ---------- */

startWorkbox()

function startWorkbox(): void {
  self.importScripts(
    `${CDN}/workbox-sw.js`,
    `${CDN}/workbox-precaching.prod.js`,
    `${CDN}/workbox-routing.prod.js`,
    `${CDN}/workbox-strategies.prod.js`,
    `${CDN}/workbox-expiration.prod.js`,
  )

  workbox.precaching.cleanupOutdatedCaches()
  workbox.precaching.precacheAndRoute(self.__WB_MANIFEST)

  /* GET /api/** — network-first: свежие данные в сети, последний ответ без сети */
  workbox.routing.registerRoute(
    ({ url, request }: { url: URL; request: Request }) => request.method === 'GET' && isApi(url),
    new workbox.strategies.NetworkFirst({
      cacheName: API_CACHE,
      networkTimeoutSeconds: 5,
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 120,
          maxAgeSeconds: 7 * 24 * 60 * 60,
          purgeOnQuotaError: true,
        }),
      ],
    }),
  )
}

/* ---------- Очередь мутаций без сети ---------- */

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method === 'GET') return

  const url = new URL(request.url)
  if (!isApi(url) || isSession(url)) return

  event.respondWith(
    (async () => {
      try {
        return await fetch(request.clone())
      } catch {
        const body = await request.clone().text()
        await enqueue({
          id: crypto.randomUUID(),
          url: request.url,
          method: request.method,
          headers: Array.from(request.headers.entries()),
          body,
          createdAt: Date.now(),
        })
        await self.registration.sync?.register(TAG_REPLAY)
        await notifyPage('sync-outbox')
        return new Response(JSON.stringify({ queued: true }), {
          status: 202,
          headers: { 'Content-Type': 'application/json' },
        })
      }
    })(),
  )
})

/* Background Sync (Chrome/Android) и ручной повтор по сообщению страницы */
interface SyncEventLike extends ExtendableEvent {
  tag: string
}

self.addEventListener('sync', (event) => {
  const syncEvent = event as SyncEventLike
  if (syncEvent.tag === TAG_REPLAY) syncEvent.waitUntil(startReplay())
})

self.addEventListener('message', (event) => {
  if (event.data === 'replay-queue') (event as ExtendableMessageEvent).waitUntil(startReplay())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})
