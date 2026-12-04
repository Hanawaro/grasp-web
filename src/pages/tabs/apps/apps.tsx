import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable'
import { useNavigate } from 'react-router-dom'
import { appPath } from '@/features/apps/models/app-sections'
import { useAppsOrder } from './hooks/use-apps-order'
import { AppTile } from './components/app-tile'

export function AppsPage() {
    const navigate = useNavigate()
    const { order, byId, sensors, onDragEnd, canOpen } = useAppsOrder()

    return (
        <div className="mx-auto w-full max-w-2xl px-4 pb-12 pt-5 md:max-w-3xl md:pt-8">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={order} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-4">
                        {order.map((id) => {
                            const app = byId.get(id)
                            if (!app) return null
                            return (
                                <AppTile
                                    key={id}
                                    app={app}
                                    onOpen={() => {
                                        if (!canOpen()) return
                                        navigate(appPath(app.id))
                                    }}
                                />
                            )
                        })}
                    </div>
                </SortableContext>
            </DndContext>
        </div>
    )
}
