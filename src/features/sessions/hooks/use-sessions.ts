import { useCallback, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { onSessionsChanged } from '@/app/runtime/realtime/sync'
import { authApi } from '@/api/auth/auth'
import type { UserSession } from '@/api/auth/auth-contracts'
import { useToastStore } from '@/shared/stores/toast-store'

const SESSIONS_KEY = ['auth', 'sessions'] as const

function sortSessions(sessions: UserSession[]): UserSession[] {
    return [...sessions].sort((a, b) => {
        if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1
        return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    })
}

export function useSessions() {
    const queryClient = useQueryClient()
    const pushToast = useToastStore((s) => s.push)

    const sessions = useQuery({
        queryKey: SESSIONS_KEY,
        queryFn: () => authApi.sessions(),
        staleTime: 30_000,
        retry: false,
        refetchOnWindowFocus: true,
    })

    const refresh = useCallback(
        () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
        [queryClient],
    )

    useEffect(() => onSessionsChanged(() => void refresh()), [refresh])

    const revokeSession = useMutation({
        mutationFn: (sessionId: string) => authApi.revokeSession({ sessionId }),
        onSuccess: () => void refresh(),
        onError: () => pushToast({ title: 'Не удалось закрыть сессию', variant: 'danger' }),
    })

    const revokeOthers = useMutation({
        mutationFn: () => authApi.revokeOtherSessions(),
        onSuccess: () => void refresh(),
        onError: () => pushToast({ title: 'Не удалось закрыть сессии', variant: 'danger' }),
    })

    const list = sortSessions(sessions.data ?? [])

    return {
        list,
        hasOthers: list.some((session) => !session.isCurrent),
        isPending: sessions.isPending,
        isError: sessions.isError,
        revokeSession,
        revokeOthers,
    }
}
