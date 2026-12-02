/*
 * Подпись устройства для списка сессий: браузер и платформа из User-Agent.
 * Полноценный парсинг UA не нужен — важнее узнаваемость строки
 * («Safari · iPhone», «Chrome · Windows»), чем точная версия.
 */

export type DeviceKind = 'phone' | 'tablet' | 'desktop'

export interface DeviceInfo {
  kind: DeviceKind
  /** Браузер или приложение */
  browser: string
  /** Платформа */
  platform: string
}

export function describeDevice(userAgent: string | null): DeviceInfo {
  const ua = userAgent ?? ''

  const platform = /iPhone|iPod/i.test(ua)
    ? 'iPhone'
    : /iPad/i.test(ua)
      ? 'iPad'
      : /Android/i.test(ua)
        ? 'Android'
        : /Windows/i.test(ua)
          ? 'Windows'
          : /Macintosh|Mac OS X/i.test(ua)
            ? 'macOS'
            : /Linux/i.test(ua)
              ? 'Linux'
              : 'Неизвестное устройство'

  const kind: DeviceKind =
    platform === 'iPad' || (/Android/i.test(ua) && !/Mobile/i.test(ua))
      ? 'tablet'
      : platform === 'iPhone' || platform === 'Android'
        ? 'phone'
        : 'desktop'

  const browser = /YaBrowser/i.test(ua)
    ? 'Яндекс Браузер'
    : /Edg\//i.test(ua)
      ? 'Edge'
      : /OPR\/|Opera/i.test(ua)
        ? 'Opera'
        : /Firefox|FxiOS/i.test(ua)
          ? 'Firefox'
          : /Chrome|CriOS/i.test(ua)
            ? 'Chrome'
            : /Safari/i.test(ua)
              ? 'Safari'
              : 'Приложение'

  return { kind, browser, platform }
}

/** «сейчас», «12 мин назад», «3 ч назад», «2 дн назад» или дата. */
export function formatLastSeen(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ''

  const minutes = Math.max(0, Math.round((now - time) / 60_000))

  if (minutes < 1) return 'сейчас'
  if (minutes < 60) return `${minutes} мин назад`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ч назад`

  const days = Math.round(hours / 24)
  if (days < 7) return `${days} дн назад`

  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}
