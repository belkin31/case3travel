# Travel Journal — Дневник путешествий

Веб-приложение для записи и просмотра путешествий. Пользователи регистрируются, создают записи о поездках и могут читать истории других путешественников.

## Стек технологий

| Слой | Технологии |
|------|------------|
| Frontend | Vue 3, TypeScript, Vite, Vue Router, Pinia |
| Backend | Node.js, Express, TypeScript |
| База данных | SQLite (better-sqlite3) |
| Контейнеризация | Docker, Docker Compose, Nginx |

## Быстрый старт (Docker)

```bash
# Клонировать / перейти в каталог проекта
cd travel-journal

# Собрать и запустить оба контейнера
docker compose up --build -d

# Приложение доступно:
# Frontend: http://localhost:8081
# Backend API: http://localhost:3000/api
```

Остановка:

```bash
docker compose down
```

Удаление данных БД:

```bash
docker compose down -v
```

## Локальная разработка (без Docker)

### Backend

```bash
cd backend
npm install
npm run migrate    # применить миграции
npm run dev        # http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (прокси /api → :3000)
```

## Тестовые пользователи

После применения миграции `003_seed_data.sql` доступны 3 пользователя:

| Пользователь | Email | Пароль |
|--------------|-------|--------|
| anna_traveler | anna@example.com | password123 |
| ivan_explorer | ivan@example.com | password123 |
| maria_wanderer | maria@example.com | password123 |

У каждого пользователя есть готовые записи о путешествиях (всего 6 записей).

## Функциональность

### Реализованные требования

1. **Создание пользователя системы** — регистрация (`POST /api/auth/register`) и вход (`POST /api/auth/login`) с JWT-аутентификацией.
2. **Запись путешествия** — авторизованный пользователь создаёт запись через форму (`POST /api/travels`).
3. **Просмотр путешествий других пользователей** — публичная лента на главной странице (`GET /api/travels`).

### Дополнительные функции о путешествии (реализовано 6 из списка)

| Функция | Реализация |
|---------|------------|
| Местоположение (геопозиция) | Поля `location_name`, `latitude`, `longitude`; кнопка «Определить моё местоположение» (Geolocation API); карта OpenStreetMap |
| Изображения мест | Таблица `travel_images`, галерея на странице деталей |
| Стоимость путешествия | Поле `cost` (в рублях) |
| Места культурного наследия | Таблица `cultural_heritage_sites` |
| Места для посещения | Таблица `places_to_visit` со статусом «посещено / запланировано» |
| Оценки | `mobility_rating`, `safety_rating`, `population_rating`, `vegetation_rating` (шкала 1–5) |

## Структура проекта

```
travel-journal/
├── backend/
│   ├── migrations/           # SQL-миграции
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_travels.sql
│   │   └── 003_seed_data.sql
│   ├── src/
│   │   ├── types/            # TypeScript-типы (контракты бэкенда)
│   │   ├── handlers/         # Обработчики HTTP-запросов
│   │   ├── routes/           # Маршруты Express
│   │   ├── db/               # Репозиторий и миграции
│   │   └── middleware/       # JWT-аутентификация
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── contracts/        # Доменные контракты (зеркало типов бэкенда)
│   │   ├── api/              # HTTP-клиент
│   │   ├── components/       # Vue-компоненты
│   │   ├── views/            # Страницы SPA
│   │   ├── stores/           # Pinia store (auth)
│   │   └── router/           # Vue Router
│   ├── nginx.conf            # Проксирование /api → backend
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## API-документация

Базовый URL: `http://localhost:3000/api` (или `/api` через Nginx на фронтенде).

### Аутентификация

| Метод | Путь | Описание | Auth |
|-------|------|----------|------|
| POST | `/auth/register` | Регистрация | — |
| POST | `/auth/login` | Вход | — |
| GET | `/auth/me` | Текущий пользователь | Bearer JWT |

**Register / Login body:**

```json
{
  "username": "traveler",
  "email": "user@example.com",
  "password": "password123"
}
```

**Ответ:**

```json
{
  "token": "eyJhbG...",
  "user": { "id": 1, "username": "traveler", "email": "user@example.com", "created_at": "..." }
}
```

### Путешествия

| Метод | Путь | Описание | Auth |
|-------|------|----------|------|
| GET | `/travels` | Все путешествия (публично) | — |
| GET | `/travels/my` | Мои путешествия | Bearer JWT |
| GET | `/travels/:id` | Детали путешествия | — |
| POST | `/travels` | Создать запись | Bearer JWT |
| PUT | `/travels/:id` | Обновить (только автор) | Bearer JWT |
| DELETE | `/travels/:id` | Удалить (только автор) | Bearer JWT |

**Create travel body:**

```json
{
  "title": "Путешествие по Парижу",
  "description": "Описание поездки",
  "location_name": "Париж, Франция",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "cost": 1850.50,
  "mobility_rating": 5,
  "safety_rating": 4,
  "population_rating": 5,
  "vegetation_rating": 3,
  "images": [{ "image_url": "https://...", "caption": "Подпись" }],
  "cultural_heritage_sites": [{ "name": "Лувр", "description": "Музей" }],
  "places_to_visit": [{ "name": "Версаль", "description": "...", "visited": false }]
}
```

**Ответ `TravelWithDetails`:**

```json
{
  "id": 1,
  "user_id": 1,
  "username": "anna_traveler",
  "title": "...",
  "description": "...",
  "location_name": "...",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "cost": 1850.50,
  "mobility_rating": 5,
  "safety_rating": 4,
  "population_rating": 5,
  "vegetation_rating": 3,
  "created_at": "...",
  "updated_at": "...",
  "images": [...],
  "cultural_heritage_sites": [...],
  "places_to_visit": [...]
}
```

### Health check

```
GET /api/health → { "status": "ok", "service": "travel-journal-backend" }
```

## Миграции базы данных

Миграции — SQL-файлы в `backend/migrations/`, применяются автоматически при старте сервера.

| Файл | Описание |
|------|----------|
| `001_create_users.sql` | Таблица пользователей |
| `002_create_travels.sql` | Таблицы путешествий, изображений, культурного наследия, мест для посещения |
| `003_seed_data.sql` | 3 пользователя и 6 готовых записей о путешествиях |

Ручной запуск:

```bash
cd backend && npm run migrate
```

Таблица `schema_migrations` отслеживает применённые миграции. Пароли seed-пользователей перезаписываются корректным bcrypt-хешем при применении `003_seed_data.sql`.

## Доменные контракты

Типы бэкенда: `backend/src/types/index.ts`  
Типы фронтенда: `frontend/src/contracts/index.ts`

Контракты фронтенда зеркалируют типы бэкенда и ответы хэндлеров:

- `UserPublic`, `Travel`, `TravelWithDetails`
- `CreateTravelRequest`, `UpdateTravelRequest`
- `TravelImage`, `CulturalHeritageSite`, `PlaceToVisit`
- `TravelRatings`, `TravelLocation`
- `AuthResponse`, `ApiError`

Это обеспечивает типобезопасность при работе с API на стороне Vue SPA.

## Переменные окружения

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `PORT` | `3000` | Порт backend |
| `DB_PATH` | `backend/data/travel_journal.db` | Путь к SQLite |
| `JWT_SECRET` | `travel-journal-secret-key` | Секрет JWT |
| `VITE_API_URL` | `/api` | Базовый URL API для фронтенда |

---

## Анализ выполненной задачи

### 1. Архитектура и разделение ответственности

Приложение построено по классической схеме **SPA + REST API**. Фронтенд (Vue 3) отвечает за UI и маршрутизацию, бэкенд (Express) — за бизнес-логику и персистентность. SQLite выбрана как лёгкая встраиваемая СУБД, идеально подходящая для учебного проекта и Docker-развёртывания без внешних зависимостей.

### 2. Модель данных и нормализация

Схема БД нормализована: основная сущность `travels` связана one-to-many с `travel_images`, `cultural_heritage_sites` и `places_to_visit`. Оценки (удобство, безопасность, населённость, растительность) хранятся в основной таблице как целые числа 1–5 с CHECK-ограничениями. Геопозиция представлена парой `latitude`/`longitude` и текстовым `location_name`.

### 3. Система миграций

Реализован собственный раннер миграций на SQL-файлах с журналом `schema_migrations`. Подход прост, прозрачен и не требует ORM. Seed-данные вынесены в отдельную миграцию `003_seed_data.sql`, что позволяет воспроизводить демо-окружение одной командой.

### 4. Аутентификация и авторизация

Используется JWT (Bearer token) с bcrypt-хешированием паролей. Публичные эндпоинты (`GET /travels`, `GET /travels/:id`) доступны без авторизации. Создание, редактирование и удаление требуют токен; редактирование ограничено владельцем записи (`user_id`).

### 5. Доменные контракты и типобезопасность

TypeScript-типы определены на бэкенде в `types/index.ts` и продублированы на фронтенде в `contracts/index.ts`. API-клиент и Vue-компоненты используют эти контракты, что снижает риск расхождения форматов данных между слоями.

### 6. Docker-инфраструктура

Два контейнера: `backend` (Node.js) и `frontend` (Nginx + статика Vue). Nginx проксирует `/api` на backend, что устраняет CORS-проблемы в production. Данные SQLite сохраняются в Docker volume `backend-data`. Healthcheck backend использует `127.0.0.1` вместо `localhost` для корректной работы в Alpine Linux.

### 7. UX и функциональность геолокации

Форма создания путешествия поддерживает автоматическое определение координат через браузерный Geolocation API. На странице деталей отображается встроенная карта OpenStreetMap. Реализованы визуальные шкалы оценок, галерея изображений и списки культурных объектов / мест для посещения.

### 8. Полнота реализации требований

Выполнены все базовые требования (пользователи, запись, просмотр чужих путешествий) и **6 из 6** дополнительных функций из задания — с запасом относительно минимума «3 из перечисленных».

---

## Рекомендации по устранению выявленных ошибок

### 1. Конфликт порта 8080

**Проблема:** На хост-машине порт 8080 был занят другим Node.js-процессом, из-за чего запросы к Docker-контейнеру фронтенда не доходили до Nginx.

**Решение:** В `docker-compose.yml` фронтенд перенесён на порт `8081`. Рекомендуется проверять занятость портов (`lsof -i :8080`) перед запуском или использовать переменную окружения для порта.

### 2. Healthcheck backend в Docker

**Проблема:** `wget http://localhost:3000` внутри Alpine-контейнера возвращал `Connection refused`, т.к. `localhost` резолвился в IPv6 (`::1`), а сервер слушал IPv4.

**Решение:** Healthcheck изменён на `http://127.0.0.1:3000/api/health`. Альтернатива — явно слушать `[::]` или добавить `NODE_OPTIONS=--dns-result-order=ipv4first`.

### 3. Ошибка сборки Vue: `export` в `<script setup>`

**Проблема:** Функция `setFormData` была объявлена через `export function`, что недопустимо в `<script setup>`.

**Решение:** Заменено на обычную функцию + `defineExpose({ setFormData })` для доступа из родительского компонента.

### 4. Повторный запуск миграций при старте

**Проблема:** Изначально миграции вызывались и в Dockerfile CMD, и в `index.ts`.

**Решение:** Миграции запускаются только из `index.ts` при старте приложения; Dockerfile CMD упрощён до `node dist/index.js`.

### 5. Множественное открытие соединений с БД

**Проблема:** `travelRepository.ts` открывает и закрывает соединение SQLite на каждый запрос; `enrichTravel` создаёт дополнительные соединения для связанных таблиц.

**Рекомендация:** Вынести singleton-подключение к БД или использовать пул; передавать `db` в `enrichTravel` вместо повторных `getDatabase()`.

### 6. Отсутствие валидации email и загрузки файлов

**Проблема:** Email не валидируется по формату; изображения принимаются только по URL, без загрузки файлов.

**Рекомендация:** Добавить библиотеку валидации (zod/joi) на бэкенде; реализовать endpoint загрузки изображений с хранением в S3/локальной FS.

### 7. JWT-секрет по умолчанию

**Проблема:** В development используется захардкоженный `JWT_SECRET`.

**Рекомендация:** В production обязательно задавать `JWT_SECRET` через переменные окружения Docker / `.env` и не коммитить секреты в репозиторий.

### 8. Отсутствие автоматических тестов

**Проблема:** Нет unit/integration тестов для API и компонентов.

**Рекомендация:** Добавить Vitest для фронтенда и supertest для бэкенда; покрыть критические сценарии: регистрация, CRUD путешествий, проверка прав доступа.

---

## Лицензия

MIT
