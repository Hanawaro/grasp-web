/** «сейчас», «12 мин назад», «3 ч назад», «2 дн назад» или дата */
export function formatLastSeen(iso: string, now = Date.now()): string {
    const time = new Date(iso).getTime()
    if (Number.isNaN(time)) return ''

    const minutes = Math.max(0, Math.round((now - time) / 60_000))

    if (minutes < 1) return 'сейчас'
    if (minutes < 60) return `${minutes} мин назад`

    const hours = Math.round(minutes / 60)
    if (hours < 24) return `${hours} ч назад`

    const days = Math.round(hours / 24)
    if (days < 7) return `${days} дн назад`

    return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}
