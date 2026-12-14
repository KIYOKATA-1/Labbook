import type { MyBooking } from "../domain/booking.ts";
import type { MyBookingsRepository } from "./my-bookings-repository.ts";

export class ListMyBookings {
  private readonly repository: MyBookingsRepository;

  constructor(repository: MyBookingsRepository) {
    this.repository = repository;
  }

  async execute(userId: string) {
    const upcoming: MyBooking[] = [];
    const inProgress: MyBooking[] = [];
    const history: MyBooking[] = [];

    for (const booking of await this.repository.listByUser(userId)) {
      switch (booking.status) {
        case "active":
          upcoming.push(booking);
          break;
        case "in_progress":
          inProgress.push(booking);
          break;
        default:
          history.push(booking);
      }
    }

    return { upcoming, inProgress, history: history.reverse() };
  }
}
