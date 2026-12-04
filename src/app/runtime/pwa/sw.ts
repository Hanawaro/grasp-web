/// <reference lib="webworker" />

/*
 * Service Worker: офлайн-оболочка и кэш последних GET-ответов API.
 *
 * Очереди мутаций здесь нет намеренно: create/update/delete требуют связи,
 * без сети запрос просто уходит в ошибку и пользователь видит сообщение.
 * Кэшируются только те данные, которые уже были загружены, чтобы их можно
 * было просмотреть без сервера.
 *
 * Никаких внешних рантаймов (workbox с CDN): воркер самодостаточен, иначе
 * при недоступном CDN он не установится и офлайн-режим не заработает.
 *
 * Сборка: vite-plugin-pwa injectManifest подставляет self.__WB_MANIFEST —
 * список файлов оболочки с ревизиями.
 */

declare const self: ServiceWorkerGlobalScope & {
    __WB_MANIFEST: Array<{ url: string; revision: string | null }>
}

const SHELL_CACHE = 'grasp-shell-v1'
const API_CACHE = 'grasp-api-v1'
/** Запросы с этим заголовком (проверка связи) воркер не перехватывает */
const PROBE_HEADER = 'x-grasp-probe'
/** Сколько ждём сеть на GET /api, прежде чем отдать кэш */
const API_TIMEOUT_MS = 5000

const SHELL_URLS = self.__WB_MANIFEST.map((entry) => entry.url)
const INDEX_URL = '/index.html'

/* ---------- Установка и обновление ---------- */

self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(SHELL_CACHE)
            // Поштучно: один недоступный файл не должен ломать всю установку
            await Promise.all(
                SHELL_URLS.map(async (url) => {
                    try {
                        await cache.add(new Request(url, { cache: 'reload' }))
                    } catch {
                        /* файл пропущен — остальная оболочка рабочая */
                    }
                }),
            )
        })(),
    )
})

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            /* Убираем кэши прошлых версий и старой реализации (workbox, очередь) */
            const keys = await caches.keys()
            await Promise.all(
                keys
                    .filter((key) => key !== SHELL_CACHE && key !== API_CACHE)
                    .map((key) => caches.delete(key)),
            )

            /* IndexedDB остались от удалённой офлайн-очереди */
            try {
                indexedDB.deleteDatabase('grasp-sw')
                indexedDB.deleteDatabase('workbox-expiration')
            } catch {
                /* браузер удалит их, как только закроются соединения */
            }

            await self.clients.claim()
        })(),
    )
})

self.addEventListener('message', (event) => {
    const data = event.data as { type?: string } | undefined
    /* Пользователь принял обновление (registerType: 'prompt') */
    if (data?.type === 'SKIP_WAITING') void self.skipWaiting()
    /* Выход из аккаунта: чужие ответы API не должны остаться на устройстве */
    if (data?.type === 'clear-api-cache') void caches.delete(API_CACHE)
})

/* ---------- Стратегии ---------- */

function offlineProblem(message: string): Response {
    return new Response(JSON.stringify({ title: message, status: 503 }), {
        status: 503,
        headers: { 'Content-Type': 'application/problem+json' },
    })
}

/** GET /api: сеть с таймаутом, при неудаче — последний сохранённый ответ */
async function networkFirstApi(request: Request): Promise<Response> {
    const cache = await caches.open(API_CACHE)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS)

    try {
        const response = await fetch(request, { signal: controller.signal })
        if (response.ok) await cache.put(request, response.clone())
        return response
    } catch {
        const cached = await cache.match(request)
        if (!cached) return offlineProblem('Нет соединения с сервером')
        const headers = new Headers(cached.headers)
        /* Метка для страницы: ответ из кэша, сеть недоступна */
        headers.set('x-grasp-cache', 'hit')
        return new Response(cached.body, {
            status: cached.status,
            statusText: cached.statusText,
            headers,
        })
    } finally {
        clearTimeout(timer)
    }
}

/** Навигация: свежий index.html из сети, офлайн — из оболочки */
async function handleNavigation(request: Request): Promise<Response> {
    try {
        return await fetch(request)
    } catch {
        const cached = await caches.match(INDEX_URL)
        return cached ?? offlineProblem('Приложение недоступно без сети')
    }
}

/** Статика оболочки: из кэша, при промахе — из сети */
async function cacheFirst(request: Request): Promise<Response> {
    const cached = await caches.match(request)
    if (cached) return cached

    try {
        const response = await fetch(request)
        if (response.ok) {
            const cache = await caches.open(SHELL_CACHE)
            await cache.put(request, response.clone())
        }
        return response
    } catch {
        return offlineProblem('Ресурс недоступен без сети')
    }
}

/* ---------- Маршрутизация ---------- */

self.addEventListener('fetch', (event) => {
    const { request } = event

    /* Проверку связи пропускаем к сети напрямую: кэш дал бы ложный «онлайн» */
    if (request.headers.get(PROBE_HEADER)) return
    if (request.method !== 'GET') return

    const url = new URL(request.url)
    if (url.origin !== self.location.origin) return

    if (request.mode === 'navigate') {
        event.respondWith(handleNavigation(request))
        return
    }

    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirstApi(request))
        return
    }

    event.respondWith(cacheFirst(request))
})
