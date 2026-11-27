import { z } from 'zod'

export const profileFormSchema = z.object({
  displayName: z.string().min(2, 'Минимум 2 символа').max(40, 'Не более 40 символов'),
  email: z.string().email('Некорректный email'),
  bio: z.string().max(200, 'Не более 200 символов').optional().or(z.literal('')),
  language: z.enum(['ru', 'en', 'de'], { message: 'Выберите язык' }),
  themePreference: z.enum(['system', 'light', 'dark'], {
    message: 'Выберите тему',
  }),
  emailUpdates: z.boolean(),
  marketing: z.boolean(),
})

/** Выводимый тип формы — единый источник для RHF + Zod */
export type ProfileFormValues = z.infer<typeof profileFormSchema>

export const defaultProfileValues: ProfileFormValues = {
  displayName: 'Иван Петров',
  email: 'ivan@example.com',
  bio: 'Продуктовый дизайнер из Москвы. Люблю чистые интерфейсы и жирный шрифт.',
  language: 'ru',
  themePreference: 'system',
  emailUpdates: true,
  marketing: false,
}

export const languageOptions = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
] as const

export const themePreferenceOptions = [
  { value: 'system', label: 'Системная' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
] as const
