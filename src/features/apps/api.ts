import { apiRequest } from '@/lib/http'

/*
 * Порядок карточек приложений хранится на сервере и привязан к пользователю
 * (app.user_preferences), поэтому переезжает между устройствами. Локальная
 * копия в localStorage нужна только как офлайн-запас: после входа серверный
 * порядок перекрывает её.
 */

const BASE = '/api/v1/preferences/apps-order'

export const appsApi = {
  getOrder: () => apiRequest<string[]>(BASE),

  saveOrder: (order: string[]) =>
    apiRequest<void>(BASE, {
      method: 'PUT',
      body: { order },
    }),
}
