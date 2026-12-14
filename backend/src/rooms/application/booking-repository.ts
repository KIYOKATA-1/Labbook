import type { Booking } from "../domain/booking.ts";

export type CreateBookingResult =
  | { status: "created"; booking: Booking }
  | { status: "not-found" | "conflict" | "invalid-time" | "invalid-subject" };

export interface BookingRepository {
  createForSlot(roomId: string, slotId: string, userId: string, subjectName: string): Promise<CreateBookingResult>;
  create(roomId: string, startsAt: Date, endsAt: Date, userId: string, subjectName: string): Promise<CreateBookingResult>;
}
