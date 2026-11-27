import * as React from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useToggleTodo, useTodos } from '@/hooks/use-todos'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { appConfig } from '@/config/env'

/** Демо custom hooks: useMediaQuery, useDebounce, server state (TanStack Query). */
export function HooksPage() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { data: todos, isLoading, error } = useTodos()
  const toggle = useToggleTodo()

  const [query, setQuery] = React.useState('')
  const debouncedQuery = useDebounce(query, 250)
  const filtered = (todos ?? []).filter((t) =>
    t.title.toLowerCase().includes(debouncedQuery.toLowerCase()),
  )

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Custom Hooks & Server State</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Демонстрация кастомных хуков:{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">useMediaQuery</code>,{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">useDebounce</code> и TanStack
          Query для серверных данных.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            Вьюпорт
            <Badge variant={isDesktop ? 'success' : 'warning'}>
              {isDesktop ? 'Desktop' : 'Mobile'}
            </Badge>
          </CardTitle>
          <CardDescription>
            useMediaQuery('(min-width: 768px)'): {isDesktop ? '>=768px' : '<768px'}
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Список задач (TanStack Query)</CardTitle>
          <CardDescription>
            Локальный поиск с useDebounce поверх серверных данных. API: {appConfig.apiBaseUrl}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {!appConfig.enableServerState ? (
            <p className="text-sm text-muted-foreground">
              Server state отключён через env VITE_ENABLE_SERVER_STATE=false.
            </p>
          ) : (
            <>
              <Input
                placeholder="Поиск по задачам…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Поиск"
              />
              <div className="min-h-[120px]">
                {isLoading && (
                  <div className="flex items-center justify-center py-10">
                    <Spinner />
                  </div>
                )}
                {error && (
                  <p className="rounded-xl bg-danger/10 p-3 text-sm text-danger" role="alert">
                    Не удалось загрузить: {error.message}
                  </p>
                )}
                {!isLoading && !error && (
                  <ul className="space-y-2">
                    {filtered.length === 0 && (
                      <li className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                        Ничего не найдено
                      </li>
                    )}
                    {filtered.map((t) => (
                      <li
                        key={t.id}
                        className="flex items-center gap-3 rounded-xl border border-border/60 p-3 transition-colors hover:bg-accent/40"
                      >
                        <Checkbox
                          checked={t.completed}
                          onCheckedChange={(v) =>
                            toggle.mutate({ id: t.id, completed: v === true })
                          }
                          disabled={toggle.isPending}
                        />
                        <span
                          className={`text-sm ${t.completed ? 'text-muted-foreground line-through' : ''}`}
                        >
                          {t.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
