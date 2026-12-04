import { Skeleton } from '@/shared/ui/skeleton/skeleton'

export function SessionsSkeleton() {
    return (
        <div aria-hidden="true">
            {[0, 1].map((index) => (
                <div key={index} className="list-row flex items-center gap-3 px-4 py-3">
                    <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-2/5" />
                        <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="h-3.5 w-14 shrink-0" />
                </div>
            ))}
        </div>
    )
}
