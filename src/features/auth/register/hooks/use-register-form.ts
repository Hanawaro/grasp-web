import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { HOME_ROUTE, ROUTES } from '@/app/router/routes'
import { useToastStore } from '@/shared/stores/toast-store'
import { authApi } from '@/api/auth/auth'
import { describeAuthError, type AuthErrorView } from '@/api/auth/auth-errors'
import { registerSchema, type RegisterFormValues } from '../models/register-schema'
import { signIn } from '@/features/auth/session/models/sign-in.ts'

export function useRegisterForm() {
    const navigate = useNavigate()
    const toast = useToastStore((s) => s.push)
    const [formError, setFormError] = useState<AuthErrorView | null>(null)
    const [pendingEmail, setPendingEmail] = useState<string | null>(null)

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { email: '', password: '', confirmPassword: '' },
    })

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null)
        try {
            const result = await authApi.register({
                email: values.email,
                password: values.password,
            })

            if (result.emailConfirmationRequired) {
                setPendingEmail(values.email)
                return
            }

            try {
                await signIn(values.email, values.password)
                toast({ title: 'Аккаунт создан', variant: 'success' })
                navigate(HOME_ROUTE, { replace: true })
            } catch {
                toast({
                    title: 'Аккаунт создан',
                    description: 'Войдите с новыми данными.',
                    variant: 'success',
                })
                navigate(ROUTES.login, { replace: true })
            }
        } catch (error) {
            const view = describeAuthError(error)
            const emailError = view.fieldErrors?.email?.[0]
            const passwordError = view.fieldErrors?.password?.[0]
            if (emailError) form.setError('email', { message: emailError })
            if (passwordError) form.setError('password', { message: passwordError })
            setFormError(view)
        }
    })

    return { form, formError, pendingEmail, onSubmit }
}
