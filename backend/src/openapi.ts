export const openApi = {
  openapi: "3.0.3",
  info: { title: "LabBook API", version: "0.1.0" },
  servers: [{ url: "/" }],
  paths: {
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
          "404": { description: "Аудитория или слот не найдены" },
          "409": { description: "Этот слот уже занят" },
        },
      },
    },
    "/rooms/{roomId}/bookings": {
      post: {
        summary: "Забронировать аудиторию",
        operationId: "createBooking",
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
          "404": { description: "Аудитория не найдена" },
          "409": { description: "Интервал пересекается с занятием или бронью" },
          "500": { description: "Внутренняя ошибка сервера" },
        },
      },
    },
  },
  components: {
    schemas: {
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
          status: { type: "string", enum: ["available", "occupied", "past"] },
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
