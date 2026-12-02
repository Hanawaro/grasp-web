import * as React from 'react'
import { create } from 'zustand'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'grasp-theme'

/** Определяет стартовую тему: сохранённая пользователем, иначе светлая. */
function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* localStorage недоступен — остаёмся на светлой теме */
  }
  return 'light'
}

interface ThemeState {
  theme: Theme
  /** Переключить тему; если передан undefined — инвертировать текущую. */
  toggle: (next?: Theme) => void
}

/**
 * Клиентское состояние темы на Zustand. Тема сохраняется в localStorage
 * и проксируется в <html> (класс .dark + data-theme). Первичная установка
 * осуществляется инлайн-скриптом в index.html, чтобы исключить мигание.
 */
export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialTheme(),
  toggle: (next) => {
    const current = get().theme
    const theme = next ?? (current === 'dark' ? 'light' : 'dark')
    set({ theme })
  },
}))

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

/** В обычном браузере красим панель Safari под тему; в standalone — нет. */
function syncThemeColor(theme: Theme): void {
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
  meta.content = theme === 'dark' ? '#000000' : '#f2f2f7'
}

function applyTheme(theme: Theme, animateSwitch: boolean): void {
  const root = document.documentElement
  // Один кадр без transition: все поверхности меняют цвет одновременно.
  // На первом рендере тема уже стоит из инлайн-скрипта — гасить нечего.
  if (animateSwitch) root.classList.add('theme-switching')
  root.classList.toggle('dark', theme === 'dark')
  root.setAttribute('data-theme', theme)
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* ignore */
  }
  syncThemeColor(theme)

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
  const previous = React.useRef<Theme | null>(null)

  React.useEffect(() => {
    const changed = previous.current !== null && previous.current !== theme
    previous.current = theme
    applyTheme(theme, changed)
  }, [theme])
}

/** Управление темой для интерфейса настроек. */
export function useTheme() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)
  return { theme, toggle }
}
