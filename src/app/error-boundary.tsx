import * as React from 'react'
import { AlertTriangle } from 'lucide-react'

export interface ErrorBoundaryProps {
    /** Сообщение для пользователя */
    message?: string
    /** Fallback при ошибке. Чаще — передать свой UI */
    fallback?: React.ReactNode
    children: React.ReactNode
}

interface State {
    hasError: boolean
    error?: Error
}

/**
 * Error Boundary — классовый компонент (единственное место, где legacy-классы
 * оправданы: ошибки в хуках/рендере можно перехватить только так).
 * Логирует ошибку и показывает fallback. Оборачивается вокруг маршрутов,
 * чтобы «тяжёлый» сбой одного экрана не ронял всё приложение.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
    override state: State = { hasError: false }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    override componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error('[ErrorBoundary]', error, info.componentStack)
    }

    private reset = (): void => {
        this.setState({ hasError: false, error: undefined })
    }

    override render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback
            return (
                <div
                    role="alert"
                    className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center"
                >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/12 text-danger">
                        <AlertTriangle className="h-7 w-7" aria-hidden />
                    </div>
                    <div className="space-y-1">
                        <h2 className="text-lg font-semibold text-foreground">
                            Что-то пошло не так
                        </h2>
                        <p className="max-w-md text-sm text-muted-foreground">
                            {this.props.message ??
                                'Произошла непредвиденная ошибка. Попробуйте ещё раз.'}
                        </p>
                    </div>
                    <button
                        onClick={this.reset}
                        className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                    >
                        Попробовать снова
                    </button>
                </div>
            )
        }
        return this.props.children
    }
}
