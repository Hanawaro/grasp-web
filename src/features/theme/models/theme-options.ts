import type { ThemePreference } from '../theme-store'

export interface ThemeOption {
    value: ThemePreference
    label: string
}

export const THEME_OPTIONS: ThemeOption[] = [
    { value: 'light', label: 'Светлая' },
    { value: 'dark', label: 'Тёмная' },
    { value: 'system', label: 'Системная' },
]
