import type { Pool } from "pg";
import type { ScheduleRepository } from "../application/schedule-repository.ts";
import type { ScheduleEntry } from "../domain/schedule-entry.ts";

type ScheduleRow =
  | (Omit<ScheduleEntry, "isOwnBooking"> & { isOwnBooking: boolean | null })
  | { title: null; startsAt: null; endsAt: null; isOwnBooking: null };

export class PostgresScheduleRepository implements ScheduleRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listForDay(roomId: string, date: string, userId: string | null): Promise<readonly ScheduleEntry[] | null> {
    const { rows } = await this.pool.query<ScheduleRow>(
      `SELECT entry.title, entry.starts_at AS "startsAt", entry.ends_at AS "endsAt", entry.is_own_booking AS "isOwnBooking"
       FROM rooms AS room
       LEFT JOIN (
         SELECT id, room_id, title, starts_at, ends_at, false AS is_own_booking FROM schedule_entries
         UNION ALL
         SELECT id::text, room_id, COALESCE(subject_name, 'Забронировано'),
                starts_at, ends_at, user_id = $3 FROM bookings WHERE cancelled_at IS NULL
       ) AS entry
         ON entry.room_id = room.id
         AND entry.starts_at < (($2::date + 1)::timestamp AT TIME ZONE 'Asia/Almaty')
         AND entry.ends_at > ($2::date::timestamp AT TIME ZONE 'Asia/Almaty')
       WHERE room.id = $1
       ORDER BY entry.starts_at, entry.id`,
      [roomId, date, userId],
    );

    if (rows.length === 0) return null;
    return rows.filter((row) => row.title !== null).map(({ isOwnBooking, ...entry }) =>
      isOwnBooking ? { ...entry, isOwnBooking: true } : entry,
    );
  }
}
