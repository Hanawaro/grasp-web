import { describe, expect, it } from 'vitest'
import { profileFormSchema } from '@/features/settings/profile/profile-schema'

describe('profileFormSchema', () => {
  const valid = {
    displayName: 'Иван Петров',
    email: 'ivan@example.com',
    bio: '',
    language: 'ru',
    themePreference: 'system',
    emailUpdates: true,
    marketing: false,
  }

  it('принимает валидные данные', () => {
    const res = profileFormSchema.safeParse(valid)
    expect(res.success).toBe(true)
  })

  it('отклоняет короткое имя', () => {
    const res = profileFormSchema.safeParse({ ...valid, displayName: 'a' })
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0]?.path).toContain('displayName')
    }
  })

  it('отклоняет некорректный email', () => {
    const res = profileFormSchema.safeParse({ ...valid, email: 'bad-email' })
    expect(res.success).toBe(false)
  })

  it('отклоняет неверный язык', () => {
    const res = profileFormSchema.safeParse({ ...valid, language: 'fr' })
    expect(res.success).toBe(false)
  })
})
