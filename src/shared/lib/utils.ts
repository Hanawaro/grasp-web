import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/*
 * Утилита слияния классов: clsx для условных классов + tailwind-merge,
 * чтобы разруливать конфликты (например, p-4 и px-2).
 *
 * Важно: tailwind-merge не знает про кастомные токены типографики из @theme
 * и по умолчанию принимает text-footnote/text-body/text-caption-* за цвет
 * текста. Из-за этого он выкидывал text-primary-foreground у кнопок
 * (чёрный текст на синем) и text-caption-1 у бейджей (текст 16px).
 * Поэтому регистрируем наши размеры в группе font-size.
 */
const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            'font-size': [
                {
                    text: [
                        'large-title',
                        'title-1',
                        'title-2',
                        'title-3',
                        'headline',
                        'body',
                        'footnote',
                        'caption-1',
                        'caption-2',
                    ],
                },
            ],
        },
    },
})

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs))
}
