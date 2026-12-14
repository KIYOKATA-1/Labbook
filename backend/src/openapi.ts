const adminSecurity = [{ sessionCookie: [] }];
const adminErrors = {
  "401": { description: "Требуется вход" },
  "403": { description: "Требуется роль администратора" },
};
const campusDateParameter = {
  name: "date",
  in: "query",
  required: true,
  description: "Дата в часовом поясе Asia/Almaty",
  schema: { type: "string", format: "date" },
};

export const openApi = {
  openapi: "3.0.3",
  info: { title: "LabBook API", version: "0.1.0" },
  servers: [{ url: "/" }],
  paths: {
    "/auth/register": {
      post: {
        summary: "Создать аккаунт студента и открыть сессию",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", minLength: 1, maxLength: 100 },
                  email: { type: "string", format: "email", maxLength: 254 },
                  password: { type: "string", format: "password", minLength: 1, maxLength: 1024 },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Аккаунт студента создан. Сессия действует восемь часов.",
            headers: { "Set-Cookie": { schema: { type: "string" } } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
          },
          "400": { description: "Некорректное имя, email или пароль" },
          "409": { description: "Аккаунт с таким email уже существует" },
        },
      },
    },
    "/admin/rooms": {
      get: {
        summary: "Список аудиторий",
        security: adminSecurity,
        responses: {
          "200": {
            description: "Аудитории кампуса",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Room" } } } },
          },
          ...adminErrors,
        },
      },
      post: {
        summary: "Добавить аудиторию",
        security: adminSecurity,
        requestBody: {
          required: true,
          content: { "application/json": { schema: {
            type: "object",
            required: ["number", "building", "capacity"],
            properties: {
              number: { type: "string", example: "Б-215" },
              building: { type: "string", example: "Б" },
              capacity: { type: "integer", minimum: 1, example: 20 },
            },
          } } },
        },
        responses: {
          "201": { description: "Аудитория добавлена" },
          "400": { description: "Некорректный номер, корпус или вместимость" },
          "409": { description: "Номер уже существует в этом корпусе" },
          ...adminErrors,
        },
      },
    },
    "/admin/slots": {
      get: {
        summary: "Слоты кампуса на дату",
        security: adminSecurity,
        parameters: [campusDateParameter],
        responses: {
          "200": {
            description: "Слоты с номером аудитории, корпусом и статусом",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/CampusSlot" } } } },
          },
          "400": { description: "Некорректная дата" },
          ...adminErrors,
        },
      },
      post: {
        summary: "Добавить слот в расписание",
        security: adminSecurity,
        requestBody: {
          required: true,
          content: { "application/json": { schema: {
            type: "object",
            required: ["roomId", "date", "start", "end"],
            properties: {
              roomId: { type: "string" },
              date: { type: "string", format: "date" },
              start: { type: "string", example: "10:00", description: "Начало в HH:mm по Asia/Almaty" },
              end: { type: "string", example: "11:00", description: "Окончание в HH:mm в тот же день" },
            },
          } } },
        },
        responses: {
          "201": { description: "Слот добавлен" },
          "400": { description: "Некорректный или прошедший интервал" },
          "404": { description: "Аудитория не найдена" },
          "409": { description: "Пересечение со слотом или занятием" },
          ...adminErrors,
        },
      },
    },
    "/admin/bookings": {
      get: {
        summary: "Бронирования кампуса на дату",
        security: adminSecurity,
        parameters: [campusDateParameter],
        responses: {
          "200": {
            description: "Брони всех пользователей, включая отменённые",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/CampusBooking" } } } },
          },
          "400": { description: "Некорректная дата" },
          ...adminErrors,
        },
      },
    },
    "/bookings/me": {
      get: {
        summary: "Получить свои будущие, текущие и прошлые брони",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": {
            description: "Список броней текущего пользователя",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["upcoming", "inProgress", "history"],
                  properties: {
                    upcoming: { type: "array", items: { $ref: "#/components/schemas/MyBooking" } },
                    inProgress: { type: "array", items: { $ref: "#/components/schemas/MyBooking" } },
                    history: { type: "array", items: { $ref: "#/components/schemas/MyBooking" } },
                  },
                },
              },
            },
          },
          "401": { description: "Требуется вход" },
        },
      },
    },
    "/bookings/{bookingId}/cancel": {
      patch: {
        summary: "Отменить свою бронь до начала",
        security: [{ sessionCookie: [] }],
        parameters: [
          { name: "bookingId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          "200": {
            description: "Бронь отменена. Повторный запрос возвращает ту же запись со статусом cancelled.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/MyBooking" } } },
          },
          "401": { description: "Требуется вход" },
          "404": { description: "Бронь отсутствует или принадлежит другому пользователю" },
          "409": { description: "Бронь уже началась" },
        },
      },
    },
    "/auth/login": {
      post: {
        summary: "Войти и получить сессионную cookie",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string", format: "password" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Текущий пользователь. Сессия действует восемь часов.",
            headers: { "Set-Cookie": { schema: { type: "string" } } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
          },
          "401": { description: "Неверная почта или пароль" },
        },
      },
    },
    "/auth/me": {
      get: {
        summary: "Получить текущего пользователя",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": {
            description: "Текущий пользователь",
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
          },
          "401": { description: "Сессия отсутствует или истекла" },
        },
      },
    },
    "/auth/logout": {
      post: {
        summary: "Завершить текущую сессию",
        responses: { "204": { description: "Сессия завершена, cookie очищена" } },
      },
    },
    "/rooms": {
      get: {
        summary: "Получить список аудиторий",
        operationId: "listRooms",
        responses: {
          "200": {
            description: "Список компьютерных аудиторий",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Room" },
                },
              },
            },
          },
          "500": { description: "Внутренняя ошибка сервера" },
        },
      },
    },
    "/rooms/{roomId}/schedule": {
      get: {
        summary: "Получить расписание аудитории на дату",
        description: "День определяется в Asia/Almaty. Ответ включает занятия и брони, пересекающие выбранный день, в порядке времени начала. Брони имеют название «Забронировано».",
        operationId: "getRoomSchedule",
        parameters: [
          {
            name: "roomId",
            in: "path",
            required: true,
            schema: { type: "string", example: "a-204" },
          },
          {
            name: "date",
            in: "query",
            required: true,
            schema: { type: "string", format: "date", example: "2026-12-14" },
          },
        ],
        responses: {
          "200": {
            description: "Список занятий. Если занятий нет, возвращается пустой массив.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ScheduleEntry" },
                },
              },
            },
          },
          "400": { description: "Дата отсутствует или некорректна" },
          "404": { description: "Аудитория не найдена" },
          "500": { description: "Внутренняя ошибка сервера" },
        },
      },
    },
    "/rooms/{roomId}/slots": {
      get: {
        summary: "Получить готовые слоты на дату по времени кампуса",
        operationId: "listRoomSlots",
        parameters: [
          { name: "roomId", in: "path", required: true, schema: { type: "string", example: "a-204" } },
          { name: "date", in: "query", required: true, schema: { type: "string", format: "date" } },
        ],
        responses: {
          "200": {
            description: "Слоты в порядке времени начала",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/RoomSlot" } },
              },
            },
          },
          "400": { description: "Дата отсутствует или некорректна" },
        },
      },
    },
    "/rooms/{roomId}/slots/{slotId}/bookings": {
      post: {
        summary: "Забронировать готовый слот",
        operationId: "bookRoomSlot",
        security: [{ sessionCookie: [] }],
        parameters: [
          { name: "roomId", in: "path", required: true, schema: { type: "string" } },
          { name: "slotId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          "201": {
            description: "Бронь подтверждена",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Booking" } } },
          },
          "400": { description: "Время слота уже наступило" },
          "401": { description: "Требуется вход" },
          "404": { description: "Аудитория или слот не найдены" },
          "409": { description: "Этот слот уже занят" },
        },
      },
    },
    "/rooms/{roomId}/bookings": {
      post: {
        summary: "Забронировать аудиторию",
        operationId: "createBooking",
        security: [{ sessionCookie: [] }],
        description: "Начало должно быть в будущем. Соседние интервалы допустимы.",
        parameters: [
          {
            name: "roomId",
            in: "path",
            required: true,
            schema: { type: "string", example: "b-312" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["startsAt", "endsAt"],
                properties: {
                  startsAt: { $ref: "#/components/schemas/BookingInstant" },
                  endsAt: { $ref: "#/components/schemas/BookingInstant" },
                },
              },
              example: {
                startsAt: "2030-12-16T10:00:00+05:00",
                endsAt: "2030-12-16T11:00:00+05:00",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Бронирование создано",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Booking" },
              },
            },
          },
          "400": { description: "Неверное время или интервал уже начался" },
          "401": { description: "Требуется вход" },
          "404": { description: "Аудитория не найдена" },
          "409": { description: "Интервал пересекается с занятием или бронью" },
          "500": { description: "Внутренняя ошибка сервера" },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      sessionCookie: { type: "apiKey", in: "cookie", name: "labbook_session" },
    },
    schemas: {
      CampusSlot: {
        allOf: [
          { $ref: "#/components/schemas/RoomSlot" },
          { type: "object", required: ["roomId", "roomNumber", "building"], properties: {
            roomId: { type: "string" }, roomNumber: { type: "string" }, building: { type: "string" },
          } },
        ],
      },
      CampusBooking: {
        allOf: [
          { $ref: "#/components/schemas/MyBooking" },
          { type: "object", required: ["userName"], properties: { userName: { type: "string", nullable: true } } },
        ],
      },
      MyBooking: {
        type: "object",
        required: ["id", "roomId", "roomNumber", "building", "startsAt", "endsAt", "status"],
        properties: {
          id: { type: "string", format: "uuid" },
          roomId: { type: "string" },
          roomNumber: { type: "string", example: "Б-312" },
          building: { type: "string", example: "Б" },
          startsAt: { $ref: "#/components/schemas/BookingInstant" },
          endsAt: { $ref: "#/components/schemas/BookingInstant" },
          status: { type: "string", enum: ["active", "in_progress", "completed", "cancelled"] },
        },
      },
      User: {
        type: "object",
        required: ["id", "name", "email", "role"],
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["student", "admin"] },
        },
      },
      Room: {
        type: "object",
        required: ["id", "number", "building", "capacity"],
        properties: {
          id: { type: "string", example: "a-204" },
          number: { type: "string", example: "А-204" },
          building: { type: "string", example: "А" },
          capacity: { type: "integer", minimum: 1, example: 24 },
        },
      },
      ScheduleEntry: {
        type: "object",
        required: ["title", "startsAt", "endsAt"],
        properties: {
          title: { type: "string", example: "Базы данных" },
          startsAt: { type: "string", format: "date-time", example: "2026-12-14T04:00:00.000Z" },
          endsAt: { type: "string", format: "date-time", example: "2026-12-14T05:30:00.000Z" },
        },
      },
      RoomSlot: {
        type: "object",
        required: ["id", "startsAt", "endsAt", "status"],
        properties: {
          id: { type: "string", format: "uuid" },
          startsAt: { $ref: "#/components/schemas/BookingInstant" },
          endsAt: { $ref: "#/components/schemas/BookingInstant" },
          status: { type: "string", enum: ["available", "occupied", "past", "mine"] },
        },
      },
      BookingInstant: {
        type: "string",
        format: "date-time",
        description: "Дата и время ISO 8601 с Z или числовым смещением. Точность до миллисекунд.",
      },
      Booking: {
        type: "object",
        required: ["id", "roomId", "startsAt", "endsAt", "createdAt"],
        properties: {
          id: { type: "string", format: "uuid" },
          roomId: { type: "string", example: "b-312" },
          startsAt: { $ref: "#/components/schemas/BookingInstant" },
          endsAt: { $ref: "#/components/schemas/BookingInstant" },
          createdAt: { $ref: "#/components/schemas/BookingInstant" },
        },
      },
    },
  },
};
