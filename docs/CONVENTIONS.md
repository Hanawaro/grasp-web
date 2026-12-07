# Архитектура и соглашения (web)

Документ описывает, как устроен проект и куда класть новый код, чтобы не приходилось переделывать. Если правило и код расходятся — прав код, правило нужно обновить.

## Слои и направление зависимостей

```
api → shared
app → pages → features → shared
```

Запрещено импортировать снизу вверх и вбок между одноимёнными слоями:

- `api` не импортирует `app`, `pages`, `features`.
- `shared` не импортирует `api`, `app`, `pages`, `features`. Если `shared` нужен HTTP или фича — внедряйте зависимость извне (см. «Инъекция зависимостей»).
- `features` не импортируют `pages` и `app`.
- `pages` не импортируют другие `pages`; общее выносится в `features` или `shared`.
- `app` может импортировать всё: это сборка приложения.

## Слои

### `api` — представление бэкенда

Один домен — один каталог: `api/auth`, `api/apps`.

- Все эндпоинты домена — в `<домен>.ts` (`api/auth/auth.ts`).
- Контракты — в `<домен>-contracts.ts` (`api/auth/auth-contracts.ts`), все пары **рядом**:

```
LoginRequest  + LoginResponse
RegisterRequest + RegisterResponse
LogoutRequest + LogoutResponse
MeRequest + MeResponse
```

- Request/Response есть у каждой операции, даже если тело пустое (`MeRequest = Record<string, never>`).
- Эндпоинт принимает `<Operation>Request` и возвращает `<Operation>Response`; никаких «сырых» параметров и `string[]` в подписи.
- Имена файлов предметные: `auth-contracts.ts`, `apps-contracts.ts`; `contracts.ts`, `types.ts`, `api.ts` запрещены.
- Транспорт (`http.ts`) тоже живёт здесь. `api` может импортировать `shared`, но не наоборот.
- Ошибки API и их классификация (что считается отказом сессии) — в `api/*-errors.ts` или в самом `api/<домен>/<домен>.ts`.

### `app` — сборка приложения

- `app/providers` — провайдеры и связывание зависимостей (`AppProviders`, `AuthProvider`).
- `app/router` — маршруты и guard-компоненты (`RequireAuth`, `GuestOnly`), они не относятся к фичам.
- `app/layout` — каркас: shell, шапка, таббар, сайдбар. Здесь допустимы хуки, знающие про роутер и сеть.
- `app/runtime` — инфраструктурные мосты: PWA, realtime, сетевой стор.

### `pages` — навигация продукта

Структура отражает разделы приложения, а не URL:

```
pages/
├─ auth/login/login.tsx
├─ auth/register/register.tsx
├─ tabs/widgets/widgets.tsx
├─ tabs/apps/apps.tsx
├─ tabs/settings/settings.tsx
└─ apps/app-section/app-section.tsx
```

- Файл называется как каталог; внутри — один корневой компонент страницы.
- Страница только агрегирует фичи и раскладывает секции. Запросы, мутации и эффекты — в хуках фич; локальные хуки страницы допустимы, если нужны только ей.
- `components/` у страницы — плоский список.
- Страница не реализует бизнес-правила, которые могут понадобиться вне её.

### `features` — бизнес-случаи

Домен → случай:

```
features/auth/login/{login.tsx, hooks/, models/}
features/auth/register/{register.tsx, hooks/, models/}
features/theme/{theme.tsx, theme-store.ts, hooks/, components/, models/}
features/account/{account.tsx, hooks/, components/}
features/sessions/{sessions.tsx, hooks/, components/, models/}
```

- Фича экспортирует компонент-блок и хуки; страница встраивает его.
- Общее для нескольких случаев одного домена — `features/<домен>/shared` (`auth/shared/ui`, `auth/shared/hooks`).
- Общее для фич разных разделов — только `shared` в корне.
- Фича не импортирует другую фичу. Нужен общий код — поднимите его в `shared` или в `features/<домен>/shared`.

### `shared` — технические средства

```
shared/
├─ ui/        компоненты без домена и роутера
├─ stores/    глобальное состояние (session-store, toast-store)
├─ domain/    механика домена, доступная нескольким фичам (session/)
├─ lib/       чистые утилиты, классы ошибок
├─ config/    env, маршруты
└─ styles/    токены и глобальные стили
```

Правило размера: `shared` в корне — если используют фичи из разных разделов; `features/<домен>/shared` — если только внутри одного домена.

## UI-кит

Каждый компонент — директория с одноимённым файлом, без `index.ts`:

```
shared/ui/button/button.tsx
shared/ui/glass-surface/glass-surface.tsx
shared/ui/list/list-section.tsx
shared/ui/menu/menu-surface.tsx
shared/ui/nav/page-title.tsx
shared/ui/tab-bar/tab-bar.tsx
```

Правила:

- Компонент настраиваемый: данные, состояние, обработчики и `className` приходят пропсами.
- Кит не знает про роутер, сеть, домен и `NAV_ITEMS`. `TabBar` получает `items`, `activeIndex`, `onSelect`, `handlers`; маршрутизация — в `app/layout`.
- Один компонент — один файл, ориентир до 150 строк.
- `components/` плоский: зависимости лежат рядом, без вложенных `components/`.
- Повторяющийся визуальный рецепт (стекло, строки списка, панель меню, заголовок навигации) живёт в одном компоненте, а не в строках классов по месту.
- Составные блоки собираются из примитивов: `MenuSurface` + `MenuItem` + `MenuHighlight`; `ListSection` + `ListRow` + `ListActionRow`.

## Состояние и данные

- Серверные данные — React Query в хуках фичи (`hooks/use-sessions.ts`, `hooks/use-apps-order.ts`).
- Клиентское глобальное состояние — Zustand в `shared/stores` (`session-store.ts`, `toast-store.ts`) или в сторе фичи, если он нужен только ей (`features/theme/theme-store.ts`).
- Один стор — файл `<feature>-store.ts` рядом с компонентом. Несколько — `stores/<name>-store.ts`. Сторы не смешиваются с моделями и компонентами в одной папке.
- Сессия — исключение из «серверные данные в React Query»: пара токенов живёт в
  `shared/stores/session-store.ts` вместе со статусом `unknown | authenticated | anonymous`.
- Приватные страницы рендерятся только при `authenticated`; пока статус `unknown`, guard
  показывает `AppSplash`, а не страницу. Токен в localStorage не означает живую сессию —
  её могли закрыть на другом устройстве.
- `restoreSession` (проверка на старте) и `useSessionKeepAlive` (обновление за 10 с до
  истечения и перепроверка при возврате на вкладку) — `features/auth/session`.
- Сетевая ошибка при проверке сессию не убивает: работаем на сохранённых токенах (offline PWA).
  Сессию очищают только `401` с терминальным кодом и `403`.

- Локальное состояние — `useState` в компоненте или хуке.
- `model`/`models` — только типы, схемы валидации, чистые функции и справочники. Запросы — `api`, эффекты — `hooks`, состояние — стор.

## Именование файлов

- kebab-case: `session-row.tsx`, `use-revoke-dialog.ts`, `login-schema.ts`.
- Запрещены бессодержательные имена: `device.ts`, `catalog.ts`, `store.ts`, `contracts.ts`, `types.ts`, `utils.ts`, `index.ts`. Если одно имя не покрывает содержимое — файл делится (`describe-device.ts` + `format-last-seen.ts`).
- Модели — во множественном числе `models/`, файлы предметные: `*-schema.ts`, `*-constants.ts`, `*-options.ts`, `describe-*.ts`, `format-*.ts`.
- Компонентный файл называется так же, как каталог: `theme/theme.tsx`, `session-row/session-row.tsx` — для кита; в фичах допускается плоский `components/session-row.tsx`.

## Инъекция зависимостей

`shared` не импортирует `api`. Механика, которой нужен транспорт, принимает его через конфигурацию:

```ts
// api/auth/auth.ts — слой api знает про shared, не наоборот
configureSessionRefresh({
    transport: (refreshToken) => authApi.refresh({ refreshToken }),
    isRejection: isSessionRejection,
})
setSessionRefresher(refreshSession)
```

Тот же приём — для любых будущих случаев, когда `shared` нужен вызов API.

## Комментарии

- Только «почему»: платформенные обходы (iOS/Safari, safe-area, high-DPI), порядок вызовов, инварианты, защита от гонок.
- JSDoc — 1–3 строки и только для публичного API компонента/хука/функции.
- Без баннеров и пересказа кода. Язык — русский, имена — английские.

## Инструменты

- Prettier: 4 пробела, одинарные кавычки, без точек с запятой, ширина 100.
- ESLint: `no-nested-ternary`, запрет `React.use*`, неиспользуемые аргументы с `_`.
- Проверки перед сдачей: `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Куда класть новый код

1. **Новый экран/раздел** → `pages/<раздел>/<экран>/<экран>.tsx`; содержимое — из фич.
2. **Новый бизнес-сценарий** (вход, оформление заказа, управление сессиями) → `features/<домен>/<случай>/`, компонент + `hooks/` + `models/`.
3. **Новый эндпоинт** → `api/<домен>/<домен>.ts` + пара `*Request/*Response` в `api/<домен>/<домен>-contracts.ts`.
4. **Общий визуальный блок** → `shared/ui/<block>/<block>.tsx` с пропсами; если блок используется только одним доменом — `features/<домен>/shared/ui`.
5. **Общее состояние** → `shared/stores` или стор фичи.
6. **Чистая функция/схема** → `features/<фича>/models/<meaningful-name>.ts`.
7. **Роутинг, guards, каркас** → `app`.

## Чек-лист перед сдачей

- Импорты не идут снизу вверх; `shared` не знает про `api`/фичи.
- Нет новых `index.ts`; импорт по конкретному пути.
- Каждый компонент в своей директории (кит) и с пропсами; нет дублей стекла/строк/меню.
- Нет файлов с именами `store.ts`, `types.ts`, `utils.ts`, `contracts.ts`, `device.ts`, `catalog.ts`.
- Контракты API: пара Request/Response рядом.
- `typecheck`, `lint`, `test`, `build` — зелёные.
