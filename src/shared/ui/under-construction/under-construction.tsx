import { Construction } from 'lucide-react'

/*
 * Заглушка для разделов, которые ещё не реализованы.
 * Название раздела показывает навигационная строка, поэтому в контенте
 * остаётся одна карточка на группированном фоне — без рамок и теней.
 */
export function UnderConstruction({ title }: { title: string }) {
    return (
        <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 md:pt-5">
            <div className="list-surface flex flex-col items-center gap-2.5 px-6 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-fill-secondary text-label-secondary">
                    <Construction className="h-7 w-7" aria-hidden />
                </span>
                <p className="text-headline text-foreground">Страница в разработке</p>
                <p className="max-w-sm text-footnote text-label-secondary">
                    Раздел «{title}» появится позже.
                </p>
            </div>
        </div>
    )
}
