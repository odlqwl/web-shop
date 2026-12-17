# APEX — интернет-магазин зимнего спортивного снаряжения

Стек: **Vue 3 + Vue Router + Pinia** (frontend), **Node.js + Express** (backend), **Supabase / PostgreSQL** (БД).

## Быстрый старт (VS Code)

### 1. База данных (Supabase)
1. Создайте проект на https://supabase.com
2. Откройте **SQL Editor**, вставьте содержимое `server/schema.sql` и нажмите **Run** (создаст таблицы и 12 тестовых товаров).
3. В **Project Settings → API** скопируйте `Project URL` и ключ **service_role**.

### 2. Настройка backend
```bash
cd server
copy .env.example .env      # macOS/Linux: cp .env.example .env
```
Заполните `server/.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `JWT_SECRET`, `ADMIN_EMAIL`.

### 3. Установка и запуск (из корня проекта, в терминале VS Code)
```bash
npm run install:all
npm run dev
```
- Сайт: http://localhost:5173
- API:  http://localhost:3000/api

Запуск по отдельности: `npm run dev --prefix server` и `npm run dev --prefix client`.

### 4. Администратор
Зарегистрируйтесь на сайте с email, который указан в `ADMIN_EMAIL` — аккаунт получит роль `admin` и в шапке появится «Админ-панель» (`/#/admin`).
Остальным можно выдать роль во вкладке «Пользователи».

## Маршруты
`/` · `/auth/login` · `/auth/register` · `/catalog` · `/catalog/:id` · `/profile` · `/cart` · `/order` · `/admin`
(используется hash-роутинг, поэтому адреса вида `/#/catalog`).

## API
| Метод | Эндпоинт | Доступ |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | публичный |
| GET/PUT | /api/auth/me | пользователь |
| GET | /api/products (search, category, sport, brand, minPrice, maxPrice, sort) | публичный |
| GET | /api/products/:id, /api/products/meta | публичный |
| POST/PUT/DELETE | /api/products | админ |
| GET/POST/PUT/DELETE | /api/cart | пользователь |
| GET/POST | /api/orders | пользователь |
| GET/PATCH | /api/admin/orders, /api/admin/users | админ |

## Публикация frontend на GitHub Pages
```bash
cd client
npm run build
```
Содержимое `client/dist` опубликуйте в ветку `gh-pages`. Backend работает на localhost, поэтому для чужих посетителей API будет недоступен — по заданию он размещается локально. В `server/.env` добавьте адрес Pages в `CLIENT_ORIGIN` (через запятую).
