import type { ScheduleEntry } from "../domain/schedule-entry.ts";

export interface ScheduleRepository {
  // A missing room returns null. A room without lessons returns an empty array.
  listForDay(roomId: string, date: string): Promise<readonly ScheduleEntry[] | null>;
}
