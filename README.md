# TaskNest Frontend

Фронтенд для системы управления задачами TaskNest на Next.js (App Router) + TypeScript.

## Запуск

```bash
npm install
npm run dev
```

Фронтенд запускается на `http://localhost:3001`.
Бэкенд (NestJS) должен быть запущен на `http://localhost:3000`.

## Переменные окружения

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Структура проекта

```
app/
  (auth)/
    login/page.tsx        — Страница входа
    register/page.tsx     — Страница регистрации
  (protected)/
    dashboard/page.tsx    — Главная (список досок)
    boards/[id]/page.tsx  — Детальная страница доски с задачами
middleware.ts             — Защита маршрутов
lib/
  api.ts                  — Централизованный API-клиент
  auth.ts                 — Функции аутентификации и работы с данными
contexts/
  AuthContext.tsx          — React-контекст авторизации
components/
  Navbar.tsx              — Навигационная панель
  BoardCard.tsx           — Карточка доски
  TaskCard.tsx            — Карточка задачи
```

## Механизм хранения токенов

Бэкенд использует два токена:

- **Refresh Token** — хранится в HttpOnly cookie (установлен бэкендом). Недоступен из JavaScript, защищён от XSS. Используется для обновления access token через `POST /auth/refresh`.
- **Access Token** — хранится в обычной cookie (установлен бэкендом) + дублируется в памяти приложения (модульная переменная в `lib/api.ts`).

### Почему accessToken в cookie, а не только в памяти?

Next.js middleware выполняется на сервере (Edge Runtime) до рендеринга страницы. Middleware не имеет доступа к JavaScript-памяти клиента или localStorage. Единственный способ проверить авторизацию в middleware — прочитать cookie из запроса. Поэтому accessToken дублируется в cookie, чтобы middleware мог проверить наличие токена и перенаправить неавторизованных пользователей на `/login`.

### Почему accessToken также хранится в памяти?

После login/register токен из ответа API сохраняется в модульной переменной через `setToken()`. Это гарантирует, что последующие API-запросы (например, `GET /auth/me`) сразу имеют актуальный токен в заголовке `Authorization: Bearer`, не дожидаясь обновления cookie.

### Автообновление токена

При получении ответа 401 от API, клиент автоматически вызывает `POST /auth/refresh` для обновления токенов и повторяет исходный запрос.

## Ролевая модель

- **USER** — просмотр досок и задач, создание задач
- **ADMIN** — создание/удаление досок, изменение статуса задач, удаление задач

## Технологии

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- React Context API
