import { z } from 'zod'

const emailField = z
    .string()
    .trim()
    .min(1, 'Укажите email')
    .max(320, 'Email длиннее 320 символов')
    .email('Некорректный email')

export const loginSchema = z.object({
    email: emailField,
    /* На входе проверяем только обязательность: состав пароля знает сервер */
    password: z.string().min(1, 'Введите пароль'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
