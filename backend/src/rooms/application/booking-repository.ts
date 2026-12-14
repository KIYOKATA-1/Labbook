import type { Booking } from "../domain/booking.ts";

export type CreateBookingResult =
  | { status: "created"; booking: Booking }
  | { status: "not-found" | "conflict" | "invalid-time" };

export interface BookingRepository {
  createForSlot(roomId: string, slotId: string, userId: string): Promise<CreateBookingResult>;
  create(roomId: string, startsAt: Date, endsAt: Date, userId: string): Promise<CreateBookingResult>;
}
