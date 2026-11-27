import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchTodos, toggleTodo, type Todo } from '@/lib/api'

/*
 * Серверный state через TanStack Query. Запросы инкапсулированы в хуки
 * (кастомные хуки для бизнес-логики), а кэширование/инвалидация остаются
 * декларативными. Used для демонстрации на странице дашборда и /hooks.
 */

const todosKey = ['todos'] as const

export function useTodos() {
  return useQuery({
    queryKey: todosKey,
    queryFn: fetchTodos,
    // демонстрационный имитатор: не тянет сеть в тестах/офлайн
    staleTime: 60_000,
  })
}

export function useToggleTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      toggleTodo(id, completed),
    onMutate: async ({ id, completed }) => {
      // Оптимистичное обновление с откатом при ошибке
      await qc.cancelQueries({ queryKey: todosKey })
      const prev = qc.getQueryData<Todo[]>(todosKey)
      qc.setQueryData<Todo[]>(
        todosKey,
        (old) => old?.map((t) => (t.id === id ? { ...t, completed } : t)) ?? [],
      )
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(todosKey, ctx.prev)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: todosKey })
    },
  })
}
