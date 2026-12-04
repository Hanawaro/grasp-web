import { LogOut } from 'lucide-react'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog/confirm-dialog'
import { ListActionRow } from '@/shared/ui/list/list-action-row'
import { SessionRow } from './components/session-row'
import { SessionsSkeleton } from './components/sessions-skeleton'
import { useRevokeDialog } from './hooks/use-revoke-dialog'
import { useSessions } from './hooks/use-sessions'

export function SessionsSection() {
    const { list, hasOthers, isPending, isError, revokeSession, revokeOthers } = useSessions()
    const revoke = useRevokeDialog({
        onRevokeSession: (sessionId) => revokeSession.mutate(sessionId),
        onRevokeOthers: () => revokeOthers.mutate(),
    })

    return (
        <>
            {isPending || isError ? (
                <SessionsSkeleton />
            ) : (
                list.map((session) => (
                    <SessionRow
                        key={session.id}
                        session={session}
                        busy={revokeSession.isPending && revokeSession.variables === session.id}
                        onRevoke={() => revoke.openDialog(session)}
                    />
                ))
            )}

            {hasOthers && (
                <ListActionRow
                    icon={LogOut}
                    label="Завершить все другие сессии"
                    pendingLabel="Закрываем…"
                    pending={revokeOthers.isPending}
                    onClick={() => revoke.openDialog('others')}
                />
            )}

            <ConfirmDialog
                open={revoke.open}
                onOpenChange={(next) => {
                    if (!next) revoke.close()
                }}
                title={revoke.title}
                description={revoke.description}
                confirmLabel="Завершить"
                tone="danger"
                onConfirm={revoke.confirm}
            />
        </>
    )
}
