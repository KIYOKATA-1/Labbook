import express from "express";
import pg from "pg";
import swaggerUi from "swagger-ui-express";
import { ManageCampus } from "./admin/application/manage-campus.ts";
import { createAdminRouter } from "./admin/http/admin-router.ts";
import { createAuthRouter } from "./auth/auth-router.ts";
import { Sessions } from "./auth/sessions.ts";
import { openApi } from "./openapi.ts";
import { CreateBooking } from "./rooms/application/create-booking.ts";
import { GetRoomSchedule } from "./rooms/application/get-room-schedule.ts";
import { ListMyBookings } from "./rooms/application/list-my-bookings.ts";
import { createBookingsRouter } from "./rooms/http/bookings-router.ts";
import { ListRooms } from "./rooms/application/list-rooms.ts";
import { createRoomsRouter } from "./rooms/http/rooms-router.ts";
import { PostgresBookingRepository } from "./rooms/infrastructure/postgres-booking-repository.ts";
import { PostgresRoomRepository } from "./rooms/infrastructure/postgres-room-repository.ts";
import { PostgresScheduleRepository } from "./rooms/infrastructure/postgres-schedule-repository.ts";

import { PostgresSlotRepository } from "./rooms/infrastructure/postgres-slot-repository.ts";

const app = express();
const port = Number(process.env.PORT ?? 8000);
const pool = new pg.Pool({ connectionTimeoutMillis: 2000 });
pool.on("error", (error) => {
  console.error("PostgreSQL connection error", error);
});
const sessions = new Sessions(pool);
const rooms = new PostgresRoomRepository(pool);
const slots = new PostgresSlotRepository(pool);
const listRooms = new ListRooms(rooms);
const getRoomSchedule = new GetRoomSchedule(new PostgresScheduleRepository(pool));
const bookings = new PostgresBookingRepository(pool);
const createBooking = new CreateBooking(bookings);

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/auth", createAuthRouter(sessions));
app.use("/admin", createAdminRouter(new ManageCampus(rooms, slots, bookings), sessions));
app.use("/bookings", createBookingsRouter(new ListMyBookings(bookings), bookings, sessions));
app.use("/rooms", createRoomsRouter(listRooms, getRoomSchedule, createBooking, slots, sessions));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApi));

app.listen(port, "127.0.0.1", () => {
  console.log(`LabBook API http://127.0.0.1:${port}`);
});
