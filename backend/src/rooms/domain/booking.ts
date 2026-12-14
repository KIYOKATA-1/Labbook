export interface Booking {
  readonly id: string;
  readonly roomId: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly createdAt: Date;
}

export type BookingStatus = "active" | "in_progress" | "completed" | "cancelled";

export interface MyBooking extends Pick<Booking, "id" | "roomId" | "startsAt" | "endsAt"> {
  readonly roomNumber: string;
  readonly building: string;
  readonly status: BookingStatus;
}
