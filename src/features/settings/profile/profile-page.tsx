import { useTheme } from '@/stores/theme'
import { ProfileForm } from './profile-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'

export function ProfilePage() {
  const { theme } = useTheme()
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Настройки профиля</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Форма на основе React Hook Form + Zod. Текущая тема приложения:{' '}
          <span className="font-medium text-foreground">{theme}</span>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Профиль</CardTitle>
          <CardDescription>Обновляйте личную информацию и предпочтения.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm />
        </CardContent>
      </Card>
    </div>
  )
}
