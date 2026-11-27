import { useCallback, useEffect, useState } from 'react'

/**
 * Хук синхронизации состояния с localStorage. Устойчив к SSR и
 * недоступному localStorage (private mode, расширения-блокировщики).
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial
    try {
      const raw = window.localStorage.getItem(key)
      return raw !== null ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore quota/security */
    }
  }, [key, value])

  const remove = useCallback(() => {
    setValue(initial)
  }, [initial])

  return [value, setValue, remove] as const
}
