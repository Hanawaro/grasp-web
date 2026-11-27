import {
  Avatar,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Divider,
} from '@/components/ui'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DemoRow, ShowcaseBlock } from './showcase'

/** Секция «Data Display» — карточки, аватары, разделители. */
export function DataDisplaySection() {
  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Card"
        description="Compound-компонент: Header/Title/Description/Content/Footer. Варианты поверхности."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Стандартная</CardTitle>
              <CardDescription>Card по умолчанию с padding md.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-label-secondary">
                Используется для отображения базовой информации в сетке.
              </p>
            </CardContent>
            <CardFooter>
              <Button size="sm">Подробнее</Button>
            </CardFooter>
          </Card>

          <Card variant="glass">
            <CardHeader>
              <CardTitle>Glass</CardTitle>
              <CardDescription>Материал с blur поверх содержимого.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-label-secondary">
                Демонстрирует backdrop-blur поверх цветного фона витрины.
              </p>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Elevated</CardTitle>
              <CardDescription>Поднятая карточка с мягкой тенью.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-label-secondary">
                Хороша для карточек, над которыми нужен акцент (KPI, выделенные блоки).
              </p>
            </CardContent>
          </Card>

          <Card variant="outline" padding="none">
            <CardMediaDemo />
            <CardHeader>
              <CardTitle>Card с медиа</CardTitle>
              <CardDescription>Изображение сверху (aspect-video object-cover).</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-label-secondary">
                Типичная карточка для мобильного лендинга или новостной ленты.
              </p>
            </CardContent>
          </Card>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Avatar"
        description="Инициалы из имени + детерминированный цвет; поддерживается src."
      >
        <DemoRow>
          <Avatar name="Иван Петров" size="sm" />
          <Avatar name="Мария Иванова" size="md" />
          <Avatar name="Алексей Сидоров" size="lg" />
          <Avatar name="Елена Кузнецова" size="xl" />
          <Avatar name="Олег Фёдоров" src="https://i.pravatar.cc/100?img=5" />
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock title="Badge & Divider" description="Метки статусов и разделители.">
        <DemoRow>
          <Badge variant="success">Опубликовано</Badge>
          <Badge variant="warning">Ожидает</Badge>
          <Badge variant="danger">Отклонено</Badge>
        </DemoRow>
        <Divider className="my-3" />
        <div className="flex flex-wrap items-center gap-2 text-footnote text-label-secondary">
          <span>Горизонтальный разделитель выше и вертикальный справа:</span>
          <span className="inline-flex items-center gap-2">
            текст
            <Divider orientation="vertical" className="h-4" />
            текст
          </span>
        </div>
      </ShowcaseBlock>
    </div>
  )
}

function CardMediaDemo() {
  return (
    <div className="relative">
      <img
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=60"
        alt="Код на экране"
        loading="lazy"
        className="aspect-video w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
      />
      <span className="absolute left-3 top-3">
        <Badge variant="glass">Featured</Badge>
      </span>
    </div>
  )
}
