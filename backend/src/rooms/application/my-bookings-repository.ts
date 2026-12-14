import type { MyBooking } from "../domain/booking.ts";

export type CancelBookingResult =
  | { status: "cancelled"; booking: MyBooking }
  | { status: "not-found" | "started" };

export interface MyBookingsRepository {
  listByUser(userId: string): Promise<readonly MyBooking[]>;
  cancel(bookingId: string, userId: string): Promise<CancelBookingResult>;
}
