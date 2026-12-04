import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/shared/ui/button/button'

describe('Button', () => {
    it('рендерит children и применяет вариант primary', () => {
        render(<Button>Нажми</Button>)
        const btn = screen.getByRole('button', { name: /нажми/i })
        expect(btn).toBeInTheDocument()
        expect(btn).toHaveClass('bg-primary')
    })

    it('показывает loading и блокирует клики', () => {
        const spy = () => {}
        render(
            <Button loading onClick={spy}>
                Сохранить
            </Button>,
        )
        const btn = screen.getByRole('button')
        expect(btn).toBeDisabled()
        expect(btn).toHaveAttribute('aria-busy', 'true')
    })

    it('вызывает onClick', async () => {
        const user = userEvent.setup()
        const spy = vi.fn()
        render(<Button onClick={spy}>Клик</Button>)
        await user.click(screen.getByRole('button', { name: /клик/i }))
        expect(spy).toHaveBeenCalledTimes(1)
    })
})

describe('theme store', () => {
    it('применяет тему к корневому элементу', async () => {
        const { useThemeStore, useThemeSync } = await import('@/features/theme/theme-store')
        useThemeStore.setState({ theme: 'light' })

        function Probe() {
            useThemeSync()
            return <span>ok</span>
        }
        render(<Probe />)

        await waitFor(() => {
            useThemeStore.getState().toggle('dark')
        })
        await waitFor(() => {
            expect(document.documentElement.classList.contains('dark')).toBe(true)
        })

        useThemeStore.setState({ theme: 'light' })
    })
})
