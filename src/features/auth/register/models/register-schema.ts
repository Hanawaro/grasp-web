import { z } from 'zod'

const PASSWORD_MIN_LENGTH = 10
const PASSWORD_MAX_LENGTH = 128

const emailField = z
    .string()
    .trim()
    .min(1, 'Укажите email')
    .max(320, 'Email длиннее 320 символов')
    .email('Некорректный email')

const newPasswordField = z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Пароль должен быть не короче ${PASSWORD_MIN_LENGTH} символов`)
    .max(PASSWORD_MAX_LENGTH, `Пароль длиннее ${PASSWORD_MAX_LENGTH} символов`)
    .regex(/\p{L}/u, 'Добавьте хотя бы одну букву')
    .regex(/\d/, 'Добавьте хотя бы одну цифру')

const confirmField = z.string().min(1, 'Повторите пароль')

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
