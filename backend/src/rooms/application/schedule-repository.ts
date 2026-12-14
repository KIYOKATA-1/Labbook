import type { ScheduleEntry } from "../domain/schedule-entry.ts";

export interface ScheduleRepository {
  listForDay(roomId: string, date: string, userId: string | null): Promise<readonly ScheduleEntry[] | null>;
}
