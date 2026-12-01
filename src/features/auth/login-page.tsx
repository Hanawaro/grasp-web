import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Field, Input, PasswordInput } from '@/components/ui'
import { HOME_ROUTE, ROUTES } from '@/router/routes'
import { AuthLayout, AuthLink, FormAlert } from './auth-layout'
import { describeAuthError, type AuthErrorView } from './errors'
import { loginSchema, type LoginFormValues } from './schemas'
import { signIn } from './session'

/*
 * Вход. Разметка как у Apple Account: поля прямо на фоне и крупная
 * кнопка «Войти» внизу. Кнопка недоступна, пока поля пустые, но ошибки
 * валидации появляются только после отправки.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<AuthErrorView | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const from = (location.state as { from?: string } | null)?.from ?? HOME_ROUTE

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await signIn(values.email, values.password)
      navigate(from, { replace: true })
    } catch (error) {
      const view = describeAuthError(error)
      const emailError = view.fieldErrors?.email?.[0]
      const passwordError = view.fieldErrors?.password?.[0]
      if (emailError) setError('email', { message: emailError })
      if (passwordError) setError('password', { message: passwordError })
      setFormError(view)
    }
  })

  return (
    <AuthLayout title="Вход" description="Войдите в свой аккаунт Grasp">
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        {formError && !formError.fieldErrors && <FormAlert>{formError.message}</FormAlert>}

        <Field label="Email" htmlFor="email" required error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label="Пароль" htmlFor="password" required error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Пароль"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Button
          type="submit"
          size="xl"
          className="mt-2 w-full"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          Войти
        </Button>

        <p className="pt-1 text-center text-footnote">
          Нет аккаунта? <AuthLink to={ROUTES.register}>Создать</AuthLink>
        </p>
      </form>
    </AuthLayout>
  )
}
