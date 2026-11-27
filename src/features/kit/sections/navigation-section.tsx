import { Link } from 'react-router-dom'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/router/routes'
import { DemoRow, ShowcaseBlock } from './showcase'

/** Секция «Navigation» — табы, аккордеон, дропдаун. */
export function NavigationSection() {
  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Tabs"
        description="На Radix: роуминг стрелками, роли tabs/tablist/tabpanel."
      >
        <Tabs defaultValue="account" className="w-full max-w-md">
          <TabsList>
            <TabsTrigger value="account">Аккаунт</TabsTrigger>
            <TabsTrigger value="billing">Оплата</TabsTrigger>
            <TabsTrigger value="security">Безопасность</TabsTrigger>
          </TabsList>
          <TabsContent value="account">
            <p className="text-footnote text-label-secondary">
              Содержимое вкладки «Аккаунт»: имя, email, пароль.
            </p>
          </TabsContent>
          <TabsContent value="billing">
            <p className="text-footnote text-label-secondary">
              Содержимое вкладки «Оплата»: план, способы оплаты.
            </p>
          </TabsContent>
          <TabsContent value="security">
            <p className="text-footnote text-label-secondary">
              Содержимое вкладки «Безопасность»: 2FA, сессии.
            </p>
          </TabsContent>
        </Tabs>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Accordion"
        description="Compound-компонент: Items + Trigger + Content. Анимация разворота через grid."
      >
        <Accordion
          type="single"
          collapsible
          className="w-full overflow-hidden rounded-xl border border-separator"
        >
          <AccordionItem value="1">
            <AccordionTrigger>Что такое Grasp UI?</AccordionTrigger>
            <AccordionContent>
              Это дизайн-система на React + TypeScript: токены, компоненты и паттерны в стиле Apple.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="2">
            <AccordionTrigger>Какие библиотеки используются?</AccordionTrigger>
            <AccordionContent>
              Radix UI (примитивы), Tailwind v4 (токены), Framer Motion (анимации), TanStack Query и
              Zustand.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="3">
            <AccordionTrigger>Можно ли переиспользовать?</AccordionTrigger>
            <AccordionContent>
              Да, все компоненты экспортируются из единой точки импорта и независимы друг от друга.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Dropdown Menu"
        description="Меню на Radix: роли menu/menuitem, клавиатура, submenus."
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Действия ▾</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuLabel>Настройки</DropdownMenuLabel>
            <DropdownMenuItem>Профиль</DropdownMenuItem>
            <DropdownMenuItem>Аккаунт</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Помощь</DropdownMenuItem>
            <DropdownMenuItem className="text-danger">Выйти</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Лэйаут-навигация"
        description="Верхняя панель приложения и ссылки роутера."
      >
        <DemoRow>
          <Button asChild variant="ghost">
            <Link to={ROUTES.home}>Главная</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to={ROUTES.hooks}>Хуки</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={ROUTES.profile}>Профиль</Link>
          </Button>
        </DemoRow>
      </ShowcaseBlock>
    </div>
  )
}
