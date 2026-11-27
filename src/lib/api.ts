import { appConfig } from '@/config/env'

/*
 * Тонкий API-слой. В проде здесь типизированный fetch/axios-клиент
 * с перехватом 401, ретраями и заголовками. В демо — простой fetch
 * к JSONPlaceholder, чтобы показать паттерн server state через
 * TanStack Query (кэш, инвалидация, реактивность, ретраи).
 */

export interface Todo {
  id: number
  title: string
  completed: boolean
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(`${appConfig.apiBaseUrl}/todos?_limit=8`)
  if (!res.ok) throw new Error(`Ошибка загрузки: ${res.status}`)
  return (await res.json()) as Todo[]
}

export async function toggleTodo(id: number, completed: boolean): Promise<Todo> {
  const res = await fetch(`${appConfig.apiBaseUrl}/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  })
  if (!res.ok) throw new Error(`Ошибка обновления: ${res.status}`)
  return (await res.json()) as Todo
}
