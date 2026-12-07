import { AppMark } from '@/shared/ui/app-mark/app-mark'
import { Spinner } from '@/shared/ui/spinner/spinner'

/**
 * Заглушка на время проверки сессии. Показывается вместо приватных страниц:
 * иначе при мёртвой сессии пользователь успевает увидеть приложение и данные,
 * а затем его выбрасывает на вход.
 */
export function AppSplash() {
    return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background">
            <AppMark size="lg" />
            <Spinner label="Проверяем сессию" />
        </div>
    )
}
