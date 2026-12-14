export interface Booking {
  readonly id: string;
  readonly roomId: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly createdAt: Date;
}
