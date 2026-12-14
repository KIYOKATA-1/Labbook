# LabBook

LabBook показывает каталог компьютерных аудиторий. Next.js запрашивает данные у Express на сервере при каждом открытии или обновлении страницы.

## Установка

Требуются Node.js 22.18+ и pnpm 10.28.0.

```sh
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
```

По умолчанию API слушает `127.0.0.1:8000`. Для смены порта скопируйте `backend/.env.example` в `backend/.env` и задайте `PORT`. Чтобы указать другой адрес API, скопируйте `frontend/.env.example` в `frontend/.env.local` и задайте `API_BASE_URL`.

## Запуск

В двух терминалах из корня проекта выполните по одной команде.

```sh
pnpm --dir backend dev
pnpm --dir frontend dev
```

- [Каталог аудиторий](http://localhost:3000/rooms)
- [Swagger UI](http://127.0.0.1:8000/docs/)

## Проверка

```sh
pnpm --dir backend typecheck
pnpm --dir backend build
pnpm --dir frontend lint
pnpm --dir frontend build
curl --fail http://127.0.0.1:8000/health
curl --fail http://127.0.0.1:8000/rooms
```

Для запуска production-сборок выполните после сборки `pnpm --dir backend start` и `pnpm --dir frontend start` в отдельных терминалах.

В Swagger UI раскройте `GET /rooms`, нажмите **Try it out**, затем **Execute**. Ожидаемый результат — HTTP 200 и JSON с двумя аудиториями.

Поменяйте вместимость А-204 на 28 в [InMemoryRoomRepository](backend/src/rooms/infrastructure/in-memory-room-repository.ts), перезапустите API и обновите каталог. После проверки верните 24 и снова перезапустите API. Остановите API и обновите страницу, чтобы увидеть сообщение об ошибке. Запустите API снова и обновите страницу, чтобы вернуть карточки.

Для подключения другого источника данных реализуйте `RoomRepository` и передайте новый репозиторий в `ListRooms` в [точке запуска API](backend/src/index.ts).
