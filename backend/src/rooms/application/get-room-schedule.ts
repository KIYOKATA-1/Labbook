import type { ScheduleRepository } from "./schedule-repository.ts";

export class GetRoomSchedule {
  private readonly repository: ScheduleRepository;

  constructor(repository: ScheduleRepository) {
    this.repository = repository;
  }

  execute(roomId: string, date: string, userId: string | null) {
    return this.repository.listForDay(roomId, date, userId);
  }
}
