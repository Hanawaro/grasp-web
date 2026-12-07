import { useEffect, useRef } from 'react'
import { create } from 'zustand'

export type Theme = 'light' | 'dark'
export type ThemePreference = Theme | 'system'

const STORAGE_KEY = 'grasp-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Тема оформления системы; при отсутствии matchMedia считаем её светлой. */
function systemTheme(): Theme {
    if (typeof window === 'undefined') return 'light'
    return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light'
}

/** Сохранённый выбор пользователя; по умолчанию — следовать системе. */
function storedPreference(): ThemePreference {
    if (typeof window === 'undefined') return 'system'
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
    } catch {
        /* localStorage недоступен — остаёмся на системной теме */
    }
    return 'system'
}

function resolveTheme(preference: ThemePreference): Theme {
    return preference === 'system' ? systemTheme() : preference
}

interface ThemeState {
    /** Что выбрал пользователь: светлая, тёмная или как в системе. */
    preference: ThemePreference
    /** Итоговая тема после раскрытия «системной». */
    theme: Theme
    setPreference: (next: ThemePreference) => void
    /** Совместимость: явная тема или инверсия текущей. */
    toggle: (next?: Theme) => void
}

/**
 * Клиентское состояние темы на Zustand. Тема сохраняется в localStorage
 * и проксируется в <html> (класс .dark + data-theme). Первичная установка
 * осуществляется инлайн-скриптом в index.html, чтобы исключить мигание.
 */
export const useThemeStore = create<ThemeState>((set, get) => {
    const preference = storedPreference()
    return {
        preference,
        theme: resolveTheme(preference),
        setPreference: (next) => {
            try {
                window.localStorage.setItem(STORAGE_KEY, next)
            } catch {
                /* ignore */
            }
            const nextTheme = resolveTheme(next)
            const changed = get().theme !== nextTheme
            set({ preference: next, theme: nextTheme })

            /*
             * Перезагрузка стартует в том же тике, до отрисовки: тема уже
             * в localStorage, инлайн-скрипт применит её до первого кадра.
             * Так нет кадра, где интерфейс успел перерисоваться и «подвис».
             */
            if (changed) {
                window.location.reload()
            }
        },
        toggle: (next) => {
            const current = get().theme
            get().setPreference(next ?? (current === 'dark' ? 'light' : 'dark'))
        },
    }
})

/* Система переключила оформление — если выбран «системный» режим, следуем за ней */
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    window.matchMedia(DARK_QUERY).addEventListener?.('change', () => {
        if (useThemeStore.getState().preference === 'system') {
            useThemeStore.getState().setPreference('system')
        }
    })
}

/**
 * Приложение открыто с домашнего экрана (standalone), а не в Safari.
 * В этом режиме статус-бар iOS окрашивается в цвет самой страницы, и
 * theme-color только мешает: он «прибивает» полосу к светлому значению.
 */
function isStandalone(): boolean {
    if (typeof window === 'undefined') return false
    const legacy = (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    return window.matchMedia('(display-mode: standalone)').matches || legacy
}

/** Фоновый цвет текущей темы — берём из токена, чтобы не дублировать палитру. */
function backgroundToken(): string {
    const value = getComputedStyle(document.documentElement)
        .getPropertyValue('--g-background')
        .trim()
    return value || '#f2f2f7'
}

/** В обычном браузере красим панель Safari под тему; в standalone — нет. */
function syncThemeColor(): void {
    const existing = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (isStandalone()) {
        existing?.remove()
        return
    }
    const meta = existing ?? document.createElement('meta')
    if (!existing) {
        meta.name = 'theme-color'
        document.head.appendChild(meta)
    }
    meta.content = backgroundToken()
}

function applyTheme(theme: Theme, animateSwitch: boolean): void {
    const root = document.documentElement
    // Один кадр без transition: все поверхности меняют цвет одновременно.
    // На первом рендере тема уже стоит из инлайн-скрипта — гасить нечего.
    if (animateSwitch) root.classList.add('theme-switching')
    root.classList.toggle('dark', theme === 'dark')
    root.setAttribute('data-theme', theme)
    syncThemeColor()

    if (!animateSwitch) return

    /* rAF не выполняется в скрытой вкладке — подстраховываемся таймером,
     иначе класс остаётся навсегда и убивает все transition в приложении */
    const cleanup = (): void => root.classList.remove('theme-switching')
    requestAnimationFrame(() => requestAnimationFrame(cleanup))
    window.setTimeout(cleanup, 150)
}

/**
 * Синхронизация темы с DOM на всё приложение: один подписчик в корне
 * (AppProviders), поэтому переключатель в настройках не зависит от того,
 * какая страница сейчас открыта.
 */
export function useThemeSync(): void {
    const theme = useThemeStore((s) => s.theme)
    const previous = useRef<Theme | null>(null)

    useEffect(() => {
        const changed = previous.current !== null && previous.current !== theme
        previous.current = theme
        applyTheme(theme, changed)
    }, [theme])
}

/** Управление темой для интерфейса настроек. */
export function useTheme() {
    const preference = useThemeStore((s) => s.preference)
    const theme = useThemeStore((s) => s.theme)
    const setPreference = useThemeStore((s) => s.setPreference)
    return { preference, theme, setPreference }
}
