# Grasp UI

Frontend-приложение (SPA) на React 19 + TypeScript + Vite. Дизайн-система в стиле Apple.

## Стек

- **React 19**, TypeScript (strict), Vite
- **React Router v6** — маршрутизация, lazy-роуты
- **TanStack Query** — server state (кэш, инвалидация, оптимистичные обновления)
- **Zustand** — клиентский state (тема, тосты)
- **React Hook Form + Zod** — формы с валидацией
- **Tailwind CSS v4** + **Radix UI** (примитивы) + **Framer Motion** — дизайн-система
- **Vitest + React Testing Library** — тесты
- **ESLint + Prettier** — код-качество

## Быстрый старт

```bash
npm install
npm run dev          # http://localhost:5173
```

Доступ с телефона по локальной сети:

```bash
npm run dev:lan      # слушает 0.0.0.0, http://<IP-ПК>:5173
```

Найдите IP ПК в сети (Windows): `ipconfig` → адрес IPv4 (например `192.168.1.10`).
На телефоне откройте `http://192.168.1.10:5173`. Убедитесь, что firewall
разрешает входящие подключения для Node.js на порту 5173.

## Команды

| Команда                 | Описание                                  |
| ----------------------- | ----------------------------------------- |
| `npm run dev`           | dev-сервер (localhost)                    |
| `npm run dev:lan`       | dev-сервер на 0.0.0.0 (доступ с телефона) |
| `npm run build`         | production-сборка (`dist/`)               |
| `npm run preview`       | предпросмотр собранного                   |
| `npm run lint`          | ESLint                                    |
| `npm run format`        | Prettier                                  |
| `npm run typecheck`     | проверка типов                            |
| `npm test`              | Vitest (unit + компонентные)              |
| `npm run test:coverage` | покрытие                                  |

## Структура

```
src/
  app/            — корневой App (роутер)
  components/ui/  — дизайн-система (примитивы на Radix)
  components/layout/, common/ — каркас приложения
  config/         — конфигурация через import.meta.env
  features/       — фичи: dashboard, kit, settings/profile, hooks-demo
  hooks/          — custom hooks (useDebounce, useMediaQuery, …)
  lib/            — утилиты, API-слой
  providers/      — композиция провайдеров (AppProviders)
  router/         — маршрутизация с lazy
  stores/         — zustand-хранилища (theme, toast)
  styles/         — дизайн-токены Tailwind v4
  test/           — setup vitest
```

## Docker

```bash
docker build -t grasp-ui .
docker run -d --name grasp-ui -p 80:80 grasp-ui
# → http://localhost  или  http://<IP-ПК>
```

Или одной командой: `deploy.cmd`.
