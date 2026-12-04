import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { ROUTES } from '@/app/router/routes'
import { useAuthStore } from '@/shared/stores/session-store'
import { signOut } from '@/features/auth/session/models/sign-out.ts'
import { ListActionRow } from '@/shared/ui/list/list-action-row'
import { ListRow } from '@/shared/ui/list/list-row'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog/confirm-dialog'

export function AccountSection() {
    const user = useAuthStore((s) => s.user)
    const navigate = useNavigate()
    const [busy, setBusy] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)

    const onSignOut = async () => {
        setBusy(true)
        try {
            await signOut()
            navigate(ROUTES.login, { replace: true })
        } finally {
            setBusy(false)
        }
    }

    return (
        <>
            <ListRow label="Эл. почта" value={user?.email ?? '—'} selectable />
            <ListRow label="Роли" value={user?.roles.length ? user.roles.join(', ') : '—'} />
            <ListActionRow
                icon={LogOut}
                label="Выйти из аккаунта"
                pendingLabel="Выходим…"
                pending={busy}
                onClick={() => setConfirmOpen(true)}
            />

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Выйти из аккаунта?"
                description="Сеанс на этом устройстве будет завершён. На других устройствах вы останетесь в системе."
                confirmLabel="Выйти"
                tone="danger"
                pending={busy}
                onConfirm={() => void onSignOut()}
            />
        </>
    )
}
