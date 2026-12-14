import { isCalendarDate } from "../domain/calendar-date.ts";
import type { BookingRepository, CreateBookingResult } from "./booking-repository.ts";

function parseInstant(value: unknown): Date | null {
  if (typeof value !== "string") return null;

  const timestamp = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)$/;
  const match = timestamp.exec(value);
  if (match?.[0] !== value || !isCalendarDate(match[1])) return null;

  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

export class CreateBooking {
  private readonly repository: BookingRepository;

  constructor(repository: BookingRepository) {
    this.repository = repository;
  }

  forSlot(roomId: string, slotId: string, userId: string) {
    return this.repository.createForSlot(roomId, slotId, userId);
  }

  execute(roomId: string, startsAtInput: unknown, endsAtInput: unknown, userId: string): Promise<CreateBookingResult> {
    const startsAt = parseInstant(startsAtInput);
    const endsAt = parseInstant(endsAtInput);

    if (!startsAt || !endsAt || endsAt <= startsAt || startsAt.getTime() < Date.now()) {
      return Promise.resolve({ status: "invalid-time" });
    }

    return this.repository.create(roomId, startsAt, endsAt, userId);
  }
}
