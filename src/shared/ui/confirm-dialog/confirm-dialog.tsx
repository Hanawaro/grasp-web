import * as React from 'react'
import { Spinner } from '@/shared/ui/spinner/spinner'
import { cn } from '@/shared/lib/utils'
import { GlassSurface } from '@/shared/ui/glass-surface/glass-surface'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog/dialog'

/*
 * Единое модальное окно подтверждения для всего проекта.
 * Материал, радиус и тени повторяют меню темы; кнопки статичны —
 * ни hover-, ни active-переходов у них нет.
 *
 * Варианты использования:
 *  - подтверждение действия: showCancel по умолчанию;
 *  - алерт с одной кнопкой: showCancel={false};
 *  - опасное действие: tone="danger" (красная кнопка);
 *  - длительная операция: pending (спиннер, кнопки блокируются);
 *  - произвольное содержимое: children между текстом и кнопками.
 */

/** Общие стили карточки: тот же материал, что у меню темы */
const CARD =
    'isolate max-w-[22rem] rounded-[28px] bg-transparent border-black/10 dark:border-white/10 p-5 ' +
    'shadow-[inset_0_1px_0_var(--g-glass-edge),0_2px_9px_rgba(0,0,0,0.10),0_-2px_8px_rgba(0,0,0,0.04)] ' +
    'dark:shadow-[0_2px_9px_rgba(0,0,0,0.35),0_-2px_8px_rgba(0,0,0,0.18)]'

/*
 * Материал вынесен в отдельный слой под содержимым: backdrop-filter живёт
 * сам по себе, и перерисовка кнопок при наведении его не задевает. Иначе
 * на дробном масштабе (125–150 %) карточка перерастеризуется и содержимое
 * сдвигается на пиксель.
 */
/** Кнопки: только плавная смена цвета, без движения и изменения размеров */
const BUTTON =
    'inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full px-4 text-[17px] font-medium select-none ' +
    // will-change: transform заранее выносит кнопку в отдельный слой:
    // смена фона на hover перерисовывается внутри этого слоя и не заставляет
    // перерисовывать карточку с backdrop-filter (иначе на дробном масштабе
    // она «прилипает» на 1 пиксель и кнопка сдвигается)
    '[will-change:transform] ' +
    'transition-colors duration-200 ease-out focus:outline-none focus-visible:outline-none ' +
    'disabled:pointer-events-none disabled:opacity-40 sm:flex-1'

const CANCEL_BUTTON = cn(BUTTON, 'bg-fill-secondary text-foreground hover:bg-fill active:bg-fill')

const CONFIRM_BUTTON: Record<ConfirmTone, string> = {
    default: cn(
        BUTTON,
        'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary/80',
    ),
    danger: cn(BUTTON, 'bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/80'),
}

export type ConfirmTone = 'default' | 'danger'

export interface ConfirmDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: React.ReactNode
    description?: React.ReactNode
    confirmLabel?: string
    cancelLabel?: string
    /** Кнопка отмены; по умолчанию показывается */
    showCancel?: boolean
    /** Крестик в углу; по умолчанию скрыт */
    showClose?: boolean
    /** Опасное действие — красная кнопка подтверждения */
    tone?: ConfirmTone
    /** Операция в процессе: спиннер на подтверждении, кнопки блокируются */
    pending?: boolean
    /** Заблокировать подтверждение без индикатора загрузки */
    confirmDisabled?: boolean
    /** Заблокировать отмену (например, пока идёт выход) */
    cancelDisabled?: boolean
    onConfirm: () => void
    /** Доп. содержимое между текстом и кнопками */
    children?: React.ReactNode
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Подтвердить',
    cancelLabel = 'Отмена',
    showCancel = true,
    showClose = false,
    tone = 'default',
    pending = false,
    confirmDisabled = false,
    cancelDisabled = false,
    onConfirm,
    children,
}: ConfirmDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent hideClose={!showClose} className={CARD}>
                <GlassSurface
                    aria-hidden
                    variant="panel"
                    className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] [backdrop-filter:none] [-webkit-backdrop-filter:none] bg-white/50 dark:bg-[#2c2c2e]/80"
                />
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description ? <DialogDescription>{description}</DialogDescription> : null}
                </DialogHeader>

                {children ? <div className="mt-3">{children}</div> : null}

                <DialogFooter className="mt-5 flex-col gap-2.5 sm:flex-row">
                    {showCancel ? (
                        <DialogClose asChild>
                            <button
                                type="button"
                                className={CANCEL_BUTTON}
                                disabled={cancelDisabled || pending}
                            >
                                {cancelLabel}
                            </button>
                        </DialogClose>
                    ) : null}
                    <button
                        type="button"
                        className={CONFIRM_BUTTON[tone]}
                        disabled={pending || confirmDisabled}
                        onClick={onConfirm}
                    >
                        {pending ? <Spinner className="h-4 w-4" /> : null}
                        {confirmLabel}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
