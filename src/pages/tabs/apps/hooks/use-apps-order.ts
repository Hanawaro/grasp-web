import { useEffect, useMemo, useRef, useState } from 'react'
import {
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { onAppsOrderChanged } from '@/app/runtime/realtime/sync'
import { useAuthStore } from '@/shared/stores/session-store'
import { appsApi } from '@/api/apps/apps'
import { APPS } from '@/features/apps/models/app-sections'

const ORDER_KEY = 'grasp-apps-order'
const OPEN_GUARD_MS = 250

/** Приводит любой список к каталогу: лишнее отбрасывает, новое дописывает в конец */
function normalizeOrder(stored: unknown): string[] {
    const known = APPS.map((app) => app.id)
    if (!Array.isArray(stored)) return known

    const valid = stored.filter((id): id is string => typeof id === 'string' && known.includes(id))
    return [...valid, ...known.filter((id) => !valid.includes(id))]
}

function readOrder(): string[] {
    try {
        return normalizeOrder(JSON.parse(window.localStorage.getItem(ORDER_KEY) ?? 'null'))
    } catch {
        return normalizeOrder(null)
    }
}

export function useAppsOrder() {
    const queryClient = useQueryClient()
    const userId = useAuthStore((s) => s.user?.id ?? 'anonymous')
    const [localOrder, setLocalOrder] = useState<string[]>(readOrder)
    const [reordered, setReordered] = useState(false)
    const lastDragEnd = useRef(0)

    const serverOrder = useQuery({
        queryKey: ['preferences', userId, 'apps-order'],
        queryFn: () => appsApi.getOrder(),
        staleTime: 5 * 60_000,
        retry: false,
    })

    const fromServer =
        serverOrder.data && serverOrder.data.length > 0 ? normalizeOrder(serverOrder.data) : null
    const order = reordered ? localOrder : (fromServer ?? localOrder)

    useEffect(() => {
        return onAppsOrderChanged((next) => {
            queryClient.setQueryData(['preferences', userId, 'apps-order'], next)
            setLocalOrder(normalizeOrder(next))
            setReordered(true)
        })
    }, [queryClient, userId])

    useEffect(() => {
        try {
            window.localStorage.setItem(ORDER_KEY, JSON.stringify(order))
        } catch {
            /* приватный режим — порядок проживёт до перезагрузки */
        }
    }, [order])

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 10 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    )

    const byId = useMemo(() => new Map(APPS.map((app) => [app.id, app] as const)), [])

    const onDragEnd = (event: DragEndEvent): void => {
        lastDragEnd.current = Date.now()
        const { active, over } = event
        if (!over || active.id === over.id) return

        const from = order.indexOf(String(active.id))
        const to = order.indexOf(String(over.id))
        if (from < 0 || to < 0) return

        const next = arrayMove(order, from, to)
        setLocalOrder(next)
        setReordered(true)
        void appsApi.saveOrder({ order: next }).catch(() => undefined)
    }

    const canOpen = (): boolean => Date.now() - lastDragEnd.current >= OPEN_GUARD_MS

    return { order, byId, sensors, onDragEnd, canOpen }
}
