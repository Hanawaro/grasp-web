export type DeviceKind = 'phone' | 'tablet' | 'desktop'

export interface DeviceInfo {
    kind: DeviceKind
    browser: string
    platform: string
}

/* Порядок важен: специфичные метки проверяются раньше общих */
const PLATFORM_RULES: ReadonlyArray<readonly [RegExp, string]> = [
    [/iPhone|iPod/i, 'iPhone'],
    [/iPad/i, 'iPad'],
    [/Android/i, 'Android'],
    [/Windows/i, 'Windows'],
    [/Macintosh|Mac OS X/i, 'macOS'],
    [/Linux/i, 'Linux'],
]

const BROWSER_RULES: ReadonlyArray<readonly [RegExp, string]> = [
    [/YaBrowser/i, 'Яндекс Браузер'],
    [/Edg\//i, 'Edge'],
    [/OPR\/|Opera/i, 'Opera'],
    [/Firefox|FxiOS/i, 'Firefox'],
    [/Chrome|CriOS/i, 'Chrome'],
    [/Safari/i, 'Safari'],
]

function matchFirst(userAgent: string, rules: ReadonlyArray<readonly [RegExp, string]>): string {
    for (const [pattern, value] of rules) {
        if (pattern.test(userAgent)) return value
    }
    return ''
}

function detectKind(userAgent: string, platform: string): DeviceKind {
    if (platform === 'iPad') return 'tablet'
    if (platform === 'Android' && !/Mobile/i.test(userAgent)) return 'tablet'
    if (platform === 'iPhone' || platform === 'Android') return 'phone'
    return 'desktop'
}

export function describeDevice(userAgent: string | null): DeviceInfo {
    const ua = userAgent ?? ''
    const platform = matchFirst(ua, PLATFORM_RULES) || 'Неизвестное устройство'
    const browser = matchFirst(ua, BROWSER_RULES) || 'Приложение'

    return { kind: detectKind(ua, platform), browser, platform }
}
