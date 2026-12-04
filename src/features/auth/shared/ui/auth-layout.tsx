import type { ReactNode } from 'react'
import { useKeepFocusVisible } from '../hooks/use-keep-focus-visible'
import { AppMark } from '@/shared/ui/app-mark/app-mark'

interface AuthLayoutProps {
    title: string
    description?: string
    children: ReactNode
    footer?: ReactNode
}

/** Общий каркас экранов авторизации в духе Apple Account */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
    useKeepFocusVisible()

    return (
        <>
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
                <div className="mb-7 flex flex-col items-center text-center">
                    <AppMark size="lg" className="mb-4" />
                    <h1 className="text-title-1 font-bold tracking-tight">{title}</h1>
                    {description && (
                        <p className="mt-1.5 text-body text-muted-foreground">{description}</p>
                    )}
                </div>

                {children}

                {footer && (
                    <div className="mt-6 text-center text-footnote text-muted-foreground">
                        {footer}
                    </div>
                )}
            </div>

            <div aria-hidden className="h-[20vh] md:hidden" />
        </>
    )
}
