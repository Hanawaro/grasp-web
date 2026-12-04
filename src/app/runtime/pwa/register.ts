import { registerSW } from 'virtual:pwa-register'

/*
 * Регистрация Service Worker (генерируется vite-plugin-pwa).
 * Только в собранном приложении: в dev воркер отключён, чтобы кэш
 * не подменял свежий код при разработке.
 *
 * registerType: 'prompt' — новая версия не активируется сама, иначе
 * пользователь мог бы потерять несохранённый ввод; вызывающий код
 * показывает тост с кнопкой «Обновить».
 */
export function registerServiceWorker(onUpdateReady: (activate: () => void) => void): void {
    if (!import.meta.env.PROD) return

    const updateSW = registerSW({
        immediate: true,
        onNeedRefresh: () => onUpdateReady(() => void updateSW(true)),
    })
}
