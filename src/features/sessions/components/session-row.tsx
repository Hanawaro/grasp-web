import { Monitor, Smartphone, Tablet } from 'lucide-react'
import type { UserSession } from '@/api/auth/auth-contracts'
import { describeDevice, type DeviceKind } from '../models/describe-device'
import { formatLastSeen } from '../models/format-last-seen'

const DEVICE_ICONS: Record<DeviceKind, typeof Monitor> = {
    phone: Smartphone,
    tablet: Tablet,
    desktop: Monitor,
}

interface SessionRowProps {
    session: UserSession
    busy: boolean
    onRevoke: () => void
}

export function SessionRow({ session, busy, onRevoke }: SessionRowProps) {
    const device = describeDevice(session.userAgent)
    const Icon = DEVICE_ICONS[device.kind]
    const details = [session.ipAddress, formatLastSeen(session.lastActiveAt)]
        .filter(Boolean)
        .join(' · ')

    return (
        <div className="list-row flex items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-fill-secondary text-label-secondary">
                <Icon className="h-[18px] w-[18px]" aria-hidden />
            </span>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                    <span className="truncate text-body">
                        {device.browser} · {device.platform}
                    </span>
                    {session.isCurrent && (
                        <span className="shrink-0 rounded-full bg-primary/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-primary">
                            Сейчас
                        </span>
                    )}
                </div>
                <div className="truncate text-[13px] text-label-secondary">{details}</div>
            </div>

            {!session.isCurrent && (
                <button
                    type="button"
                    disabled={busy}
                    onClick={onRevoke}
                    className="shrink-0 text-[15px] text-system-red transition-opacity disabled:opacity-50"
                >
                    {busy ? 'Закрываем…' : 'Завершить'}
                </button>
            )}
        </div>
    )
}
