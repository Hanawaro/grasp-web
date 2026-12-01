/* Пользовательские сообщения из Service Worker → страница */
interface SwSyncMessage {
  type: 'sync-outbox' | 'sync-done'
}

declare global {
  interface ServiceWorkerRegistration {
    /** Chrome: фоновая синхронизация, работает и при закрытой вкладке */
    sync?: { register: (tag: string) => Promise<void> }
  }

  interface WindowEventMap {
    'grasp:sync': CustomEvent<SwSyncMessage>
    'grasp:online': CustomEvent<void>
    'grasp:offline': CustomEvent<void>
  }
}

export {}
