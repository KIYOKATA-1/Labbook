# LabBook

LabBook показывает каталог компьютерных аудиторий. Next.js запрашивает данные у Express на сервере при каждом открытии или обновлении страницы.

## Установка

Требуются Node.js 22.18+, pnpm 10.28.0 и Docker с Compose.

```sh
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
```

## PostgreSQL

Из корня проекта создайте локальный файл настроек и запустите PostgreSQL.

```sh
cp backend/.env.example backend/.env
docker compose --env-file backend/.env up -d --wait postgres
```

Compose и Express используют настройки из `backend/.env`. PostgreSQL доступен с хоста на `127.0.0.1:5433`. Данные хранятся в именованном томе `postgres_data`.

Примените миграцию и заполните каталог тестовыми данными.

```sh
docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/001_create_rooms.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/002_create_schedule_entries.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/003_create_bookings.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/004_create_room_slots.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/005_create_users_and_sessions.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/006_cancel_bookings.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/007_room_numbers_and_booking_subjects.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/008_registration_email.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/migrations/009_remove_registration_email.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/seeds/rooms.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/seeds/schedule.sql

docker compose --env-file backend/.env exec -T postgres \
  sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < backend/db/seeds/slots.sql
```

Повторный seed пропускает существующие аудитории по номеру. Миграция 007 останавливается, если после обрезки пробелов найдены повторяющиеся номера.

## Запуск

По умолчанию API слушает `127.0.0.1:8000`. Порт задаётся через `PORT` в `backend/.env`. Чтобы указать другой адрес API, скопируйте `frontend/.env.example` в `frontend/.env.local` и задайте `API_BASE_URL`.

В двух терминалах из корня проекта выполните по одной команде.

```sh
pnpm --dir backend dev
pnpm --dir frontend dev
```

- [Каталог аудиторий](http://localhost:3000/rooms)
- [Swagger UI](http://127.0.0.1:8000/docs/)

## Расписание

На [странице «Аудитории»](http://localhost:3000/rooms) выберите аудиторию. По умолчанию используется текущая дата в часовом поясе `Asia/Almaty`. Выберите дату и нажмите **Показать**, чтобы сохранить её в адресе страницы.

Seed слотов добавляет готовые интервалы для А-204 и Б-312 на ближайшие 14 календарных дней, включая текущий день. Повторный запуск добавляет только недостающие интервалы. Чтобы увидеть свободные слоты после окончания текущего дня, выберите завтрашнюю дату.

На **14 декабря 2026 года** в [А-204](http://localhost:3000/rooms/a-204?date=2026-12-14) есть три занятия, а в [Б-312](http://localhost:3000/rooms/b-312?date=2026-12-14) расписание пустое. «Ночной практикум» отображается также [15 декабря](http://localhost:3000/rooms/a-204?date=2026-12-15), поскольку длится с 23:30 до 00:30 по местному времени.

Если стандартные порты заняты, запустите приложения в двух терминалах с такими настройками.

```sh
PORT=8001 pnpm --dir backend dev
API_BASE_URL=http://127.0.0.1:8001 pnpm --dir frontend dev --port 3001
```

Для этих портов используйте [ссылку на тестовое расписание](http://localhost:3001/rooms/a-204?date=2026-12-14).

## Вход и регистрация

Главная страница проверяет сессию на сервере. При действующей сессии открывается каталог, в остальных случаях — экран входа. Каталог `/rooms` доступен гостям по прямой ссылке.

На [странице регистрации](http://localhost:3000/register) введите имя, email, пароль и подтверждение пароля. После регистрации откроется каталог с новой сессией.

`POST /auth/register` принимает `name`, `email`, `password` и `passwordConfirmation`. Повторный email возвращает `409`. Клиентский `useSession()` загружает состояние через `GET /api/session`, который передаёт сессионную cookie в Express `GET /auth/me`.

Задайте локальные пароли `SEED_STUDENT_PASSWORD` и `SEED_ADMIN_PASSWORD` в `backend/.env`, затем выполните `pnpm --dir backend seed:users`. Seed создаёт аккаунты `student@labbook.local` (Анна Смирнова) и `admin@labbook.local` (Павел Орлов). Повторный запуск сохраняет существующие пароли.

Откройте [страницу входа](http://localhost:3000/login) или [страницу на проверочном порту 3001](http://localhost:3001/login). Сессия действует восемь часов. Для HTTPS задайте `SESSION_COOKIE_SECURE=true` в настройках Express.

Для проверки API через curl создайте временный файл cookie. При запуске API на 8001 обновите `LABBOOK_API_URL`.

```sh
export LABBOOK_API_URL=http://127.0.0.1:8000
LABBOOK_COOKIE_JAR=$(mktemp)
node --env-file=backend/.env -e 'process.stdout.write(JSON.stringify({email:"student@labbook.local",password:process.env.SEED_STUDENT_PASSWORD}))' \
  | curl --fail-with-body -c "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/auth/login" \
    -H 'Content-Type: application/json' --data-binary @-
curl --fail -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/auth/me"
```

## Бронирование

Войдите, нажмите **Выбрать слот**, проверьте аудиторию и время кампуса в диалоге, укажите название предмета и нажмите **Подтвердить бронь**. Владелец видит «Моя бронь», остальные видят «Занято». Старые брони без владельца отображаются как «Занято».

Запросите слоты на дату из периода seed и подставьте идентификатор слота со статусом `available`.

```sh
export LABBOOK_API_URL=http://127.0.0.1:8000
export LABBOOK_SLOT_DATE=2026-12-15
curl --fail "$LABBOOK_API_URL/rooms/b-312/slots?date=$LABBOOK_SLOT_DATE"
export LABBOOK_SLOT_ID=идентификатор_свободного_слота
curl -i -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/rooms/b-312/slots/$LABBOOK_SLOT_ID/bookings" \
  -H 'Content-Type: application/json' -d '{"subjectName":"Базы данных"}'
```

Для проверки гонки отправьте два таких POST одновременно с одним новым свободным ID. Один ответ будет `201`, второй — `409`. Время сервер берёт из записи слота в PostgreSQL.

Прежний API бронирования по интервалу также доступен. При запуске API на порту 8001 поменяйте `LABBOOK_API_URL`.

```sh
export LABBOOK_API_URL=http://127.0.0.1:8000
curl -i -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/rooms/b-312/bookings" \
  -H 'Content-Type: application/json' \
  -d '{"startsAt":"2030-12-16T10:00:00+05:00","endsAt":"2030-12-16T11:00:00+05:00","subjectName":"Базы данных"}'
curl --fail "$LABBOOK_API_URL/rooms/b-312/schedule?date=2030-12-16"
```

Первый запрос к свободному интервалу возвращает `201`, повторный возвращает `409`. Проверьте, что бронь на 11:00–12:00 доступна сразу после 10:00–11:00. Для проверки конфликта с занятием используйте будущий интервал из расписания А-204.

Для проверки одновременных запросов выберите свободный интервал, например 13:00–14:00. Ожидаются один `201` и один `409`.

```sh
request='{"startsAt":"2030-12-16T13:00:00+05:00","endsAt":"2030-12-16T14:00:00+05:00","subjectName":"Базы данных"}'
for attempt in 1 2; do
  curl -sS -o /dev/null -w '%{http_code}\n' -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/rooms/b-312/bookings" \
    -H 'Content-Type: application/json' -d "$request" &
done
wait
```

## Мои бронирования

После входа откройте [«Мои бронирования»](http://localhost:3000/bookings). Будущую бронь можно отменить до начала. Она останется в истории, а слот снова станет доступен.

Используйте сессионную cookie из раздела «Вход». Возьмите идентификатор будущей брони из ответа первого запроса.

```sh
curl --fail -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/bookings/me"
export LABBOOK_BOOKING_ID=идентификатор_будущей_брони
curl --fail -b "$LABBOOK_COOKIE_JAR" -X PATCH \
  "$LABBOOK_API_URL/bookings/$LABBOOK_BOOKING_ID/cancel"
curl --fail -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/bookings/me"
```

Отменённая бронь появится в `history` со статусом `cancelled`. Такой же повторный PATCH вернёт её текущий статус. Запрос от другого пользователя вернёт `404`, от гостя — `401`.

Завершите сессию и проверьте, что `GET /auth/me` возвращает `401` даже при повторной отправке прежней cookie.

```sh
curl -i -b "$LABBOOK_COOKIE_JAR" -X POST "$LABBOOK_API_URL/auth/logout"
curl -i -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/auth/me"
rm "$LABBOOK_COOKIE_JAR"
```

## Кабинет администратора

Чтобы создать только одного администратора, задайте `RESET_ADMIN_NAME`, `RESET_ADMIN_EMAIL` и `RESET_ADMIN_PASSWORD` в локальном `backend/.env` и выполните `pnpm --dir backend seed:admin`. Команда добавляет аккаунт с новым email без очистки базы и запуска остальных seed-команд.

Войдите как `admin@labbook.local` и откройте [кабинет администратора](http://localhost:3000/admin). Во вкладке «Аудитории» можно добавить аудиторию, во вкладке «Слоты» — добавить интервал в пределах выбранного дня. Во вкладке «Бронирования» отображаются брони всех пользователей на выбранную дату, включая отменённые. Дата и время задаются в `Asia/Almaty`.

Для проверки API войдите по инструкции из раздела «Вход», используя `admin@labbook.local` и `SEED_ADMIN_PASSWORD`. Укажите порт работающего API в `LABBOOK_API_URL`. Пример добавляет аудиторию, затем создаёт для неё слот на будущую дату.

```sh
curl --fail-with-body -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/admin/rooms" \
  -H 'Content-Type: application/json' \
  -d '{"number":"700"}'

export LABBOOK_ROOM_ID=идентификатор_из_ответа
export LABBOOK_ADMIN_DATE=2030-12-16
node -e 'process.stdout.write(JSON.stringify({roomId:process.env.LABBOOK_ROOM_ID,date:process.env.LABBOOK_ADMIN_DATE,start:"10:00",end:"11:00"}))' \
  | curl --fail-with-body -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/admin/slots" \
    -H 'Content-Type: application/json' --data-binary @-

curl --fail -b "$LABBOOK_COOKIE_JAR" "$LABBOOK_API_URL/admin/bookings?date=$LABBOOK_ADMIN_DATE"
```

Войдите студентом, откройте новую аудиторию в каталоге, выберите ту же дату и подтвердите бронь. После входа администратором эта бронь появится в списке с именем студента. Для студенческой cookie каждый запрос к `/admin/*` возвращает `403`, для гостя — `401`.

## Проверка

```sh
pnpm --dir backend typecheck
pnpm --dir backend build
pnpm --dir frontend lint
pnpm --dir frontend build
pnpm --dir frontend exec tsc --noEmit
curl --fail http://127.0.0.1:8000/health
curl --fail http://127.0.0.1:8000/rooms
curl --fail 'http://127.0.0.1:8000/rooms/a-204/schedule?date=2026-12-14'
```

Для запуска production-сборок выполните после сборки `pnpm --dir backend start` и `pnpm --dir frontend start` в отдельных терминалах.

В Swagger UI раскройте `GET /rooms`, нажмите **Try it out**, затем **Execute**. Ожидаемый результат — HTTP 200 и JSON с двумя аудиториями.
