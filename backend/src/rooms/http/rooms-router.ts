import { json, Router } from "express";
import type { CreateBooking } from "../application/create-booking.ts";
import type { GetRoomSchedule } from "../application/get-room-schedule.ts";
import type { ListRooms } from "../application/list-rooms.ts";

import { isCalendarDate } from "../domain/calendar-date.ts";
import type { SlotRepository } from "../application/slot-repository.ts";
import { createBookingHandler, createSlotBookingHandler } from "./create-booking-handler.ts";

export function createRoomsRouter(
  listRooms: ListRooms,
  getRoomSchedule: GetRoomSchedule,
  createBooking: CreateBooking,
  slots: SlotRepository,
) {
  const router = Router();

  router.get("/", async (_request, response) => {
    response.json(await listRooms.execute());
  });

  router.get("/:roomId/schedule", async (request, response) => {
    const { date } = request.query;
    if (!isCalendarDate(date)) {
      response.status(400).json({ message: "Укажите корректную дату в формате YYYY-MM-DD" });
      return;
    }

    const schedule = await getRoomSchedule.execute(request.params.roomId, date);
    if (schedule === null) {
      response.status(404).json({ message: "Аудитория не найдена" });
      return;
    }

    response.json(schedule);
  });

  router.post("/:roomId/bookings", json(), createBookingHandler(createBooking));

  router.get("/:roomId/slots", async (request, response) => {
    const { date } = request.query;
    if (!isCalendarDate(date)) {
      response.status(400).json({ message: "Укажите корректную дату в формате YYYY-MM-DD" });
      return;
    }

    response.json(await slots.listForDay(request.params.roomId, date));
  });

  router.post("/:roomId/slots/:slotId/bookings", createSlotBookingHandler(createBooking));

  return router;
}
