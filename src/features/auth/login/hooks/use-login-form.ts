import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { HOME_ROUTE } from '@/app/router/routes'
import { describeAuthError, type AuthErrorView } from '@/api/auth/auth-errors'
import { loginSchema, type LoginFormValues } from '../models/login-schema'
import { signIn } from '@/features/auth/session/models/sign-in.ts'

export function useLoginForm() {
    const navigate = useNavigate()
    const location = useLocation()
    const [formError, setFormError] = useState<AuthErrorView | null>(null)

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    })

    const from = (location.state as { from?: string } | null)?.from ?? HOME_ROUTE

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null)
        try {
            await signIn(values.email, values.password)
            navigate(from, { replace: true })
        } catch (error) {
            const view = describeAuthError(error)
            const emailError = view.fieldErrors?.email?.[0]
            const passwordError = view.fieldErrors?.password?.[0]
            if (emailError) form.setError('email', { message: emailError })
            if (passwordError) form.setError('password', { message: passwordError })
            setFormError(view)
        }
    })

    return { form, formError, onSubmit }
}
