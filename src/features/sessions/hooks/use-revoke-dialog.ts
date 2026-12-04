import { useState } from 'react'
import type { UserSession } from '@/api/auth/auth-contracts'
import { describeDevice } from '../models/describe-device'

export type RevokeTarget = UserSession | 'others' | null

function titleFor(target: RevokeTarget): string {
    return target === 'others' ? 'Завершить все другие сессии?' : 'Завершить сессию?'
}

function descriptionFor(target: RevokeTarget): string {
    if (target === 'others') {
        return 'Все сеансы, кроме текущего, будут завершены. На этот компьютер это не повлияет.'
    }
    if (!target) return ''

    const device = describeDevice(target.userAgent)
    return `Сеанс ${device.browser} · ${device.platform} будет завершён.`
}

interface UseRevokeDialogOptions {
    onRevokeSession: (sessionId: string) => void
    onRevokeOthers: () => void
}

export function useRevokeDialog({ onRevokeSession, onRevokeOthers }: UseRevokeDialogOptions) {
    const [target, setTarget] = useState<RevokeTarget>(null)
    const [open, setOpen] = useState(false)

    const openDialog = (next: UserSession | 'others') => {
        setTarget(next)
        setOpen(true)
    }

    const close = () => setOpen(false)

    const confirm = () => {
        const current = target
        setOpen(false)
        if (current === 'others') onRevokeOthers()
        else if (current) onRevokeSession(current.id)
    }

    return {
        open,
        target,
        title: titleFor(target),
        description: descriptionFor(target),
        openDialog,
        close,
        confirm,
    }
}
