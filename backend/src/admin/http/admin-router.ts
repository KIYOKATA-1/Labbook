import { json, Router, type RequestHandler } from "express";
import { requireSession, sameOrigin } from "../../auth/session-http.ts";
import type { Sessions } from "../../auth/sessions.ts";
import { isCalendarDate } from "../../rooms/domain/calendar-date.ts";
import type { ManageCampus } from "../application/manage-campus.ts";

function datedList(list: (date: string) => Promise<unknown>): RequestHandler {
  return async (request, response) => {
    const { date } = request.query;
    if (!isCalendarDate(date)) {
      response.status(400).json({ message: "Укажите корректную дату" });
      return;
    }

    response.json(await list(date));
  };
}

export function createAdminRouter(campus: ManageCampus, sessions: Sessions) {
  const router = Router();
  router.use(requireSession(sessions, "admin"), (_request, response, next) => {
    response.set("Cache-Control", "private, no-store");
    next();
  });

  router.get("/rooms", async (_request, response) => {
    response.json(await campus.listRooms());
  });
  router.get("/slots", datedList((date) => campus.listSlots(date)));
  router.get("/bookings", datedList((date) => campus.listBookings(date)));

  router.post("/rooms", sameOrigin, json(), async (request, response) => {
    const { number, building, capacity } = request.body ?? {};
    const result = await campus.addRoom(number, building, capacity);
    switch (result.status) {
      case "created":
        response.status(201).json(result.room);
        break;
      case "invalid":
        response.status(400).json({ message: "Укажите номер, корпус и целую вместимость от одного места" });
        break;
      case "conflict":
        response.status(409).json({ message: "Аудитория с таким номером уже есть в этом корпусе" });
        break;
    }
  });

  router.post("/slots", sameOrigin, json(), async (request, response) => {
    const { roomId, date, start, end } = request.body ?? {};
    const result = await campus.addSlot(roomId, date, start, end);
    switch (result.status) {
      case "created":
        response.status(201).json(result.slot);
        break;
      case "invalid":
        response.status(400).json({ message: "Укажите корректный интервал в пределах выбранной даты" });
        break;
      case "past":
        response.status(400).json({ message: "Время начала уже прошло" });
        break;
      case "not-found":
        response.status(404).json({ message: "Аудитория не найдена" });
        break;
      case "conflict":
        response.status(409).json({ message: "Интервал пересекается с другим слотом или занятием" });
        break;
    }
  });

  return router;
}
