import { useEffect, useState } from 'react'

/** Отделяет «прилипшую» шапку от прокрученной страницы */
export function useScrolled(threshold = 2): boolean {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > threshold)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [threshold])

    return scrolled
}
