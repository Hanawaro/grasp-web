import { useEffect, useState } from 'react'
import { useNetworkStore } from '@/app/runtime/network-store'

export interface NavTitleView {
    key: string
    label: string
}

const LEAVE_CLEANUP_MS = 340

function resolveView(title: string, status: string): NavTitleView {
    if (status === 'online') return { key: 'title', label: title }
    if (status === 'updating') return { key: 'status-updating', label: 'Обновление' }
    return { key: 'status-connecting', label: 'Соединение' }
}

export function useNavTitle(title: string) {
    const status = useNetworkStore((s) => s.status)
    const view = resolveView(title, status)

    const [display, setDisplay] = useState<{ current: NavTitleView; leaving: NavTitleView | null }>(
        { current: view, leaving: null },
    )

    if (display.current.key !== view.key || display.current.label !== view.label) {
        setDisplay({ current: view, leaving: display.current })
    }

    useEffect(() => {
        if (!display.leaving) return
        const timer = window.setTimeout(() => {
            setDisplay((state) => (state.leaving ? { ...state, leaving: null } : state))
        }, LEAVE_CLEANUP_MS)
        return () => window.clearTimeout(timer)
    }, [display.leaving])

    return display
}
