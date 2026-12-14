export interface ScheduleEntry {
  readonly title: string;
  readonly isOwnBooking?: true;
  readonly startsAt: Date;
  readonly endsAt: Date;
}
