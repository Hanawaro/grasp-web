import { ThemeSection } from '@/features/theme/theme'
import { AccountSection } from '@/features/account/account'
import { SessionsSection } from '@/features/sessions/sessions'
import { ListSection } from '@/shared/ui/list/list-section'

export function SettingsPage() {
    return (
        <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 md:pt-5">
            <ListSection title="Оформление">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <span className="text-body">Тема</span>
                    <ThemeSection />
                </div>
            </ListSection>

            <ListSection title="Аккаунт">
                <AccountSection />
            </ListSection>

            <ListSection title="Устройства" className="mb-0">
                <SessionsSection />
            </ListSection>
        </div>
    )
}
