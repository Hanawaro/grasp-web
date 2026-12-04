import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { Button } from '@/shared/ui/button/button'
import { Field, Input, PasswordInput } from '@/shared/ui/field/field'
import { ROUTES } from '@/app/router/routes'
import { AuthLayout } from '@/features/auth/shared/ui/auth-layout'
import { TextLink } from '@/shared/ui/text-link/text-link'
import { AuthNotice } from '@/features/auth/shared/ui/auth-notice'
import { FormAlert } from '@/features/auth/shared/ui/form-alert'
import { useRegisterForm } from '@/features/auth/register/hooks/use-register-form'

export function RegisterScreen() {
    const { form, formError, pendingEmail, onSubmit } = useRegisterForm()
    const {
        register,
        formState: { errors, isSubmitting },
    } = form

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
                    Уже есть аккаунт? <TextLink to={ROUTES.login}>Войти</TextLink>
                </p>
            </form>
        </AuthLayout>
    )
}
