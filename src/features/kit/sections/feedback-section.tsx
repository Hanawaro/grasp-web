import { useToastStore } from '@/stores/toast'
import { Badge, Button, EmptyState, Skeleton, Spinner } from '@/components/ui'
import { DemoRow, ShowcaseBlock, StateStack } from './showcase'

/** Секция «Feedback» — тосты, бейджи, скелетоны, спиннеры, empty state. */
export function FeedbackSection() {
  const push = useToastStore((s) => s.push)

  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Toast / Snackbar"
        description="Уведомления через zustand-стейт + Radix viewport + Framer анимация. Варианты — стратегия cva."
      >
        <DemoRow>
          <Button
            onClick={() =>
              push({ title: 'Готово', description: 'Изменения сохранены.', variant: 'success' })
            }
          >
            Success
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              push({ title: 'Внимание', description: 'Не забудьте проверить.', variant: 'warning' })
            }
          >
            Warning
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              push({ title: 'Ошибка', description: 'Не удалось отправить.', variant: 'danger' })
            }
          >
            Danger
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              push({ title: 'Информация', description: 'Новая версия доступна.', variant: 'info' })
            }
          >
            Info
          </Button>
          <Button
            variant="ghost"
            onClick={() => push({ title: 'Просто тост', description: 'Без акцента.' })}
          >
            Default
          </Button>
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock title="Badge" description="Бейджи всех вариантов + dot-индикатор.">
        <DemoRow>
          <Badge variant="primary" dot>
            Primary
          </Badge>
          <Badge variant="success" dot>
            Success
          </Badge>
          <Badge variant="warning" dot>
            Warning
          </Badge>
          <Badge variant="danger" dot>
            Danger
          </Badge>
          <Badge variant="info" dot>
            Info
          </Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="glass">Glass</Badge>
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock title="Skeleton & Spinner" description="Заглушки загрузки.">
        <DemoRow className="items-start gap-8">
          <StateStack>
            <span className="text-caption-2 font-semibold uppercase tracking-wide text-label-secondary">
              Skeleton
            </span>
            <div className="w-64 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          </StateStack>
          <StateStack>
            <span className="text-caption-2 font-semibold uppercase tracking-wide text-label-secondary">
              Spinner · размеры
            </span>
            <DemoRow>
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
            </DemoRow>
          </StateStack>
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock title="Empty State" description="Сообщение при отсутствии данных.">
        <EmptyState
          title="Записей пока нет"
          description="Создайте первую задачу, чтобы увидеть её здесь."
          action={<Button size="sm">Создать</Button>}
        />
      </ShowcaseBlock>
    </div>
  )
}
