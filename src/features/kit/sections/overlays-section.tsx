import { useDisclosure } from '@/hooks/use-disclosure'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui'
import { ShowcaseBlock } from './showcase'

/** Секция «Overlays» — модалки, дровер, поповер, тултип. */
export function OverlaysSection() {
  const drawer = useDisclosure()

  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Modal / Dialog"
        description="На Radix: focus-trap, Esc, aria-modal. Анимация scale-in."
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button>Открыть модалку</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Вы уверены?</DialogTitle>
              <DialogDescription>
                Это действие нельзя отменить. Оно удалит выбранный элемент безвозвратно.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Отмена</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="danger">Удалить</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Drawer"
        description="Боковая панель. Управляется ходом useDisclosure (custom hook)."
      >
        <Button onClick={drawer.open}>Открыть drawer</Button>
        <Drawer open={drawer.isOpen} onOpenChange={drawer.setIsOpen}>
          <DrawerContent side="right">
            <DrawerHeader>
              <DrawerTitle>Боковая панель</DrawerTitle>
              <DrawerDescription>
                Панель справа с анимацией slide-in. Закрывается по Esc или клику на фон.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 px-5 pb-6 text-footnote text-label-secondary">
              Содержимое drawer. Здесь могут быть фильтры, детали или меню.
            </div>
          </DrawerContent>
        </Drawer>
      </ShowcaseBlock>

      <ShowcaseBlock title="Tooltip" description="Подсказка при наведении (Radix + Framer).">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary">Наведите на меня</Button>
          </TooltipTrigger>
          <TooltipContent>Это всплывающая подсказка↑</TooltipContent>
        </Tooltip>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Popover"
        description="Компактное всплывающее окно с анимацией scale-in."
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Открыть popover</Button>
          </PopoverTrigger>
          <PopoverContent className="w-72">
            <div className="space-y-2">
              <h4 className="text-headline">Уведомления</h4>
              <p className="text-footnote text-label-secondary">
                Popover удобен для быстрых действий. Здесь может быть список, календарь или форма.
              </p>
              <Button size="sm" className="w-full">
                Понятно
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </ShowcaseBlock>
    </div>
  )
}
