import { useEffect, type ReactNode } from 'react'
import { restoreSession } from './session'

/*
 * Восстанавливает сессию в фоне, не блокируя первый рендер.
 * Токены читаются синхронно из localStorage, поэтому роутер сразу знает,
 * гость перед нами или авторизованный пользователь; профиль догружается
 * запросом к /users/me и обновляет шапку без скелетонов и сдвигов.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void restoreSession()
  }, [])

  return <>{children}</>
}
