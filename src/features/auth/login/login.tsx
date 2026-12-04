import { Button } from '@/shared/ui/button/button'
import { Field, Input, PasswordInput } from '@/shared/ui/field/field'
import { ROUTES } from '@/app/router/routes'
import { AuthLayout } from '@/features/auth/shared/ui/auth-layout'
import { TextLink } from '@/shared/ui/text-link/text-link'
import { FormAlert } from '@/features/auth/shared/ui/form-alert'
import { useLoginForm } from '@/features/auth/login/hooks/use-login-form'

export function LoginScreen() {
    const { form, formError, onSubmit } = useLoginForm()
    const {
        register,
        formState: { errors, isSubmitting },
    } = form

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
                    Нет аккаунта? <TextLink to={ROUTES.register}>Создать</TextLink>
                </p>
            </form>
        </AuthLayout>
    )
}
