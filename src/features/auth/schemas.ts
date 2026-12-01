import { z } from 'zod'

/*
 * Схемы форм авторизации. Правила дублируют backend (FluentValidation:
 * Grasp.Application/Modules/Auth/Commands/*), чтобы пользователь видел
 * ошибку до запроса. Источник истины — сервер: ослаблять здесь правила
 * нельзя, иначе получим 400 после успешной локальной валидации.
 */

/** Auth:PasswordMinLength по умолчанию (Grasp.Application/Modules/Auth/Options) */
export const PASSWORD_MIN_LENGTH = 10
export const PASSWORD_MAX_LENGTH = 128

export const emailField = z
  .string()
  .trim()
  .min(1, 'Укажите email')
  .max(320, 'Email длиннее 320 символов')
  .email('Некорректный email')

export const newPasswordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Пароль должен быть не короче ${PASSWORD_MIN_LENGTH} символов`)
  .max(PASSWORD_MAX_LENGTH, `Пароль длиннее ${PASSWORD_MAX_LENGTH} символов`)
  .regex(/\p{L}/u, 'Добавьте хотя бы одну букву')
  .regex(/\d/, 'Добавьте хотя бы одну цифру')

const confirmField = z.string().min(1, 'Повторите пароль')

export const loginSchema = z.object({
  email: emailField,
  // На входе проверяем только обязательность: состав пароля знает сервер
  password: z.string().min(1, 'Введите пароль'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    email: emailField,
    password: newPasswordField,
    confirmPassword: confirmField,
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают',
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
