import { useEffect } from 'react'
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
 * Хук-обёртка: применяет тему к DOM и подписывается на системные изменения,
 * только пока пользователь не выбрал тему вручную.
 */
export function useTheme() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* ignore */
    }
    // meta theme-color
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#000000' : '#f2f2f7')
  }, [theme])

  return { theme, toggle, isDark: theme === 'dark' }
}
