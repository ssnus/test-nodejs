# Уведомления через Telegram (NestJS Microservices)

Микросервисная система для асинхронной отправки уведомлений в Telegram через RabbitMQ с гарантией доставки и защитой от дублей.

## 🚀 Быстрый старт

1. Склонируйте репозиторий и создайте файл `.env` в корне (см. [Настройка окружения](#настройка-окружения)).
2. Запустите инфраструктуру и сервисы через Docker:
   ```bash
   docker compose up --build -d
   ```
3. Проверьте работоспособность:
   ```bash
   curl -X GET http://127.0.0.1:<PRODUCER_HTTP_PORT>/health
   ```

## 🏗 Архитектура

Система состоит из трёх изолированных NestJS-микросервисов:
- **Producer**: Принимает HTTP-запросы и надежно публикует события в RabbitMQ (с поддержкой Publisher Confirms).
- **Consumer**: Читает очередь, проверяет идемпотентность через **Redis** и вызывает Telegram-сервис. При ошибках использует DLX-очереди для отложенных повторов (ретраев).
- **Telegram Service**: Внутренний HTTP-сервис для отправки сообщений в Telegram Bot API. Защищен in-memory Rate Limiter'ом.

## 🛠 Настройка окружения

Создайте файл `.env` в корне проекта и укажите следующие обязательные переменные:

```env
# Токен бота, полученный у @BotFather
TELEGRAM_BOT_TOKEN=

# ID чата или группы, куда будут падать уведомления
TELEGRAM_CHAT_ID=

# Произвольная секретная строка для общения сервисов внутри сети
INTERNAL_SERVICE_TOKEN=

# (Опционально) Секрет для авторизации запросов к Producer API
PRODUCER_API_KEY=
```
*(Остальные переменные, такие как порты и доступы к RMQ, уже преднастроены в `docker-compose.yml`)*

## 🧪 Разработка и тесты

Для локальной разработки (без Docker) вам потребуются запущенные RabbitMQ и Redis.

- **Сборка всех сервисов**: `npm run build`
- **Линтер**: `npm run lint`
- **Юнит-тесты**: `npm test`
- **E2E-тесты**: `npm run test:e2e:all` (убедитесь, что настроен `.env`)

## 📡 API Endpoints

### Producer API
Публикация нового уведомления. Требует заголовок `x-api-key: <PRODUCER_API_KEY>`.

**POST** `http://127.0.0.1:<PRODUCER_HTTP_PORT>/v1/notifications/events`
```json
{
  "messageId": "123e4567-e89b-12d3-a456-426614174000",
  "eventType": "user.registered",
  "payload": {
    "userId": 1,
    "email": "test@example.com"
  }
}
```
**Swagger UI:** доступен по пути `/docs` (только при `NODE_ENV !== 'production'`).
