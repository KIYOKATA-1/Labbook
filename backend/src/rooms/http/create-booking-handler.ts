import type { Request, Response } from "express";
import type { CreateBookingResult } from "../application/booking-repository.ts";
import type { CreateBooking } from "../application/create-booking.ts";

function sendBookingResult(
  response: Response,
  result: CreateBookingResult,
  conflictMessage: string,
  notFoundMessage = "Аудитория не найдена",
) {
  switch (result.status) {
    case "created":
      response.status(201).json(result.booking);
      break;
    case "invalid-subject":
      response.status(400).json({ message: "Укажите название предмета длиной до 120 символов" });
      break;
    case "invalid-time":
      response.status(400).json({ message: "Укажите корректный интервал в будущем" });
      break;
    case "not-found":
      response.status(404).json({ message: notFoundMessage });
      break;
    case "conflict":
      response.status(409).json({ message: conflictMessage });
      break;
  }
}

export function createBookingHandler(createBooking: CreateBooking) {
  return async (request: Request<{ roomId: string }>, response: Response) => {
    const result = await createBooking.execute(
      request.params.roomId, request.body?.startsAt, request.body?.endsAt, response.locals.userId, request.body?.subjectName,
    );
    sendBookingResult(response, result, "Этот интервал уже занят");
  };
}

export function createSlotBookingHandler(createBooking: CreateBooking) {
  return async (request: Request<{ roomId: string; slotId: string }>, response: Response) => {
    const { roomId, slotId } = request.params;
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(slotId)) {
      response.status(404).json({ message: "Слот не найден" });
      return;
    }

    const result = await createBooking.forSlot(roomId, slotId, response.locals.userId, request.body?.subjectName);
    sendBookingResult(response, result, "Этот слот уже занят", "Аудитория или слот не найдены");
  };
}
