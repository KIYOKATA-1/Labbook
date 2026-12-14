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
          capacity: { type: "integer", minimum: 0, example: 24 },
        },
      },
    },
  },
};
