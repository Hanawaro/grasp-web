import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { Button, Field, Input, PasswordInput } from '@/components/ui'
import { HOME_ROUTE, ROUTES } from '@/router/routes'
import { useToastStore } from '@/stores/toast'
import { AuthLayout, AuthLink, AuthNotice, FormAlert } from './auth-layout'
import { authApi } from './api'
import { describeAuthError, type AuthErrorView } from './errors'
import { registerSchema, type RegisterFormValues } from './schemas'
import { signIn } from './session'

/*
 * Регистрация в стиле Apple Account: поля прямо на фоне, крупная кнопка
 * внизу. Backend возвращает 201 и признак emailConfirmationRequired
 * (Auth:RequireConfirmedEmailForLogin). Если подтверждение не требуется
 * (dev-конфиг), сразу входим — пользователь не должен вводить пароль
 * дважды. Рассылки писем в проекте нет, поэтому при требовании
 * подтверждения показываем сообщение обратиться к администратору.
 */
export function RegisterPage() {
  const navigate = useNavigate()
  const toast = useToastStore((s) => s.push)
  const [formError, setFormError] = useState<AuthErrorView | null>(null)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const result = await authApi.register({ email: values.email, password: values.password })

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
      if (emailError) setError('email', { message: emailError })
      if (passwordError) setError('password', { message: passwordError })
      setFormError(view)
    }
  })

  if (pendingEmail) {
    return (
      <AuthLayout title="Аккаунт создан">
        <AuthNotice
          icon={MailCheck}
          title={`Зарегистрирован ${pendingEmail}`}
          actions={
            <Button asChild variant="ghost">
              <Link to={ROUTES.login}>Перейти ко входу</Link>
            </Button>
          }
        >
          Для входа нужно подтверждение email, но отправка писем пока не настроена.
          Обратитесь к администратору.
        </AuthNotice>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Регистрация" description="Создайте аккаунт Grasp">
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

        <Field
          label="Пароль"
          htmlFor="password"
          required
          hint="Минимум 10 символов, буквы и цифры"
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Пароль"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Field
          label="Повторите пароль"
          htmlFor="confirmPassword"
          required
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Повторите пароль"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </Field>

        <Button
          type="submit"
          size="xl"
          className="mt-2 w-full"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          Создать аккаунт
        </Button>

        <p className="pt-1 text-center text-footnote">
          Уже есть аккаунт? <AuthLink to={ROUTES.login}>Войти</AuthLink>
        </p>
      </form>
    </AuthLayout>
  )
}
