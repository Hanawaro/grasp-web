import {
    BookOpen,
    LayoutDashboard,
    ListChecks,
    Star,
    Target,
    Wallet,
    type LucideIcon,
} from 'lucide-react'

/*
 * Каталог приложений: единственный источник данных и для экрана «Приложения»,
 * и для маршрутов /apps/:id, и для заголовка в шапке. Поэтому карточка,
 * страница раздела и пункт меню не расходятся между собой.
 */

export interface AppDefinition {
    id: string
    label: string
    /** Короткое описание раздела — заполняет карточку */
    subtitle: string
    icon: LucideIcon
    /** Градиент карточки, как у системных приложений */
    gradient: string
    /** Тот же градиент для тёмной темы — глубже и без свечения на чёрном */
    gradientDark: string
}

export const APPS: AppDefinition[] = [
    {
        id: 'goals',
        label: 'Цели',
        subtitle: 'Что делать сейчас и прогноз',
        icon: Target,
        gradient: 'linear-gradient(160deg, #34c759, #249a42)',
        gradientDark: 'linear-gradient(160deg, #257a39, #155a29)',
    },
    {
        id: 'reminders',
        label: 'Напоминания',
        subtitle: 'Интервалы, сдвиги и беклог',
        icon: ListChecks,
        gradient: 'linear-gradient(160deg, #ff7a7a, #f04a52)',
        gradientDark: 'linear-gradient(160deg, #b04a4e, #8f3038)',
    },
    {
        id: 'finance',
        label: 'Финансы',
        subtitle: 'Кошельки, переводы, статистика',
        icon: Wallet,
        gradient: 'linear-gradient(160deg, #3ad9d0, #12b0c4)',
        gradientDark: 'linear-gradient(160deg, #20766f, #075f6d)',
    },
    {
        id: 'boards',
        label: 'Доски',
        subtitle: 'Канбан, беклог и статистика',
        icon: LayoutDashboard,
        gradient: 'linear-gradient(160deg, #b475ff, #7a5cf0)',
        gradientDark: 'linear-gradient(160deg, #7448b0, #4f3896)',
    },
    {
        id: 'grades',
        label: 'Оценки',
        subtitle: 'Ежедневные метрики и настройки',
        icon: Star,
        gradient: 'linear-gradient(160deg, #ffb84d, #ff9a0a)',
        gradientDark: 'linear-gradient(160deg, #b07c22, #8f5a06)',
    },
    {
        id: 'diary',
        label: 'Дневник',
        subtitle: 'Записи по дням',
        icon: BookOpen,
        gradient: 'linear-gradient(160deg, #4f86ff, #3257e8)',
        gradientDark: 'linear-gradient(160deg, #3259ad, #23368c)',
    },
]

export function findApp(id: string | undefined): AppDefinition | undefined {
    return APPS.find((app) => app.id === id)
}

/** Путь страницы приложения — он же маршрут /apps/:appId */
export function appPath(id: string): string {
    return `/apps/${id}`
}
