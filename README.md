# URL Checker — Сервис асинхронной проверки списка URL

Полноценное приложение для асинхронной проверки URL-адресов с тёмной cybersecurity-темой.

## Стек

**Backend:**
- Node.js 22 + TypeScript
- Express.js
- In-memory хранение (без БД)

**Frontend:**
- React 18 + TypeScript
- Vite
- Tailwind CSS 4
- Zustand (state management)
- React Router v6
- Lucide React (icons)

## Структура проекта

```
url-checker/
├── backend/                 # Express REST API
│   ├── src/
│   │   ├── index.ts         # Точка входа
│   │   ├── app.ts           # Настройка Express
│   │   ├── types.ts         # TypeScript интерфейсы
│   │   ├── store.ts         # In-memory хранилище
│   │   ├── urlChecker.ts    # Асинхронная проверка URL
│   │   └── routes/
│   │       └── jobs.ts      # Роуты /api/jobs
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── frontend/                # React SPA
│   ├── src/
│   │   ├── api/client.ts    # API клиент
│   │   ├── store/           # Zustand store
│   │   ├── components/      # Общие компоненты
│   │   ├── pages/           # Страницы
│   │   └── types/           # TypeScript типы
│   ├── package.json
│   ├── vite.config.ts
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## API Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| `POST` | `/api/jobs` | Создать задание проверки URL |
| `GET` | `/api/jobs` | Список всех заданий |
| `GET` | `/api/jobs/:id` | Детали задания |
| `DELETE` | `/api/jobs/:id` | Отменить задание |

### POST /api/jobs

**Request:**
```json
{
  "urls": ["https://example.com", "https://google.com"]
}
```

**Response (201):**
```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### GET /api/jobs

**Response (200):**
```json
[
  {
    "id": "...",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "status": "completed",
    "totalUrls": 2,
    "successCount": 2,
    "errorCount": 0
  }
]
```

### GET /api/jobs/:id

**Response (200):**
```json
{
  "id": "...",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "status": "completed",
  "urls": [
    {
      "url": "https://example.com",
      "status": "success",
      "httpStatus": 200,
      "error": null,
      "startedAt": "2024-01-01T00:00:00.000Z",
      "completedAt": "2024-01-01T00:00:05.234Z",
      "duration": 5234
    }
  ]
}
```

### DELETE /api/jobs/:id

**Response (200):**
```json
{
  "success": true
}
```

## Запуск через Docker Compose

```bash
# Собрать и запустить
docker compose up --build

# Фронтенд: http://localhost
# Бэкенд API: http://localhost:3001
```

## Запуск в режиме разработки

### Backend

```bash
cd backend
npm install
npm run dev    # Запуск с tsx (hot reload)
```

### Frontend

```bash
cd frontend
npm install
npm run dev    # Запуск с Vite dev server (http://localhost:5173)
```

> При разработке фронтенд автоматически проксирует `/api/*` запросы на `http://localhost:3001`.

## Логика проверки URL

- Для каждого URL выполняется HTTP HEAD-запрос
- Перед сохранением результата — искусственная задержка (случайно, 0–10 секунд)
- Не более 5 одновременных HEAD-запросов на одно задание
- Допускается одновременная обработка нескольких заданий
- Timeout запроса: 10 секунд

## Статусы

**Задания:** `pending` → `in_progress` → `completed` / `cancelled` / `failed`

**URL:** `pending` → `in_progress` → `success` / `error` / `cancelled`