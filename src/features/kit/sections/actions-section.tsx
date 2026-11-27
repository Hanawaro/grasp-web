import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/router/routes'
import { DemoRow, ShowcaseBlock, StateLabel, StateStack } from './showcase'

/** Секция «Actions» — кнопки: все варианты, размеры, состояния. */
export function ActionsSection() {
  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Варианты Button"
        description="Стратегия вариантов через CVA: primary/secondary/ghost/danger/outline/glass."
      >
        <div className="space-y-4">
          <DemoRow>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="glass">Glass</Button>
          </DemoRow>
          <DemoRow>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <Button variant="primary" loading>
              Loading
            </Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
            <Button variant="danger" disabled>
              Disabled
            </Button>
          </DemoRow>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Размеры" description="sm / md / lg / icon.">
        <DemoRow className="items-end">
          <StateStack>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </StateStack>
          <StateStack>
            <StateLabel>Icon</StateLabel>
            <Button size="icon" variant="secondary" aria-label="Поиск">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Button>
          </StateStack>
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="AsChild (composition)"
        description="Button как слот для ссылки роутера через Radix Slot — маршрутизация без дублирования стилей."
      >
        <DemoRow>
          <Button asChild variant="primary">
            <Link to={ROUTES.profile}>Ссылка на профиль</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={ROUTES.hooks}>Custom Hooks</Link>
          </Button>
        </DemoRow>
      </ShowcaseBlock>
    </div>
  )
}
