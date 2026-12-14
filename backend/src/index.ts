import express from "express";
import swaggerUi from "swagger-ui-express";
import { openApi } from "./openapi.ts";
import { ListRooms } from "./rooms/application/list-rooms.ts";
import { createRoomsRouter } from "./rooms/http/rooms-router.ts";
import { InMemoryRoomRepository } from "./rooms/infrastructure/in-memory-room-repository.ts";

const app = express();
const port = Number(process.env.PORT ?? 8000);
const listRooms = new ListRooms(new InMemoryRoomRepository());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/rooms", createRoomsRouter(listRooms));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApi));

app.listen(port, "127.0.0.1", () => {
  console.log(`LabBook API http://127.0.0.1:${port}`);
});
