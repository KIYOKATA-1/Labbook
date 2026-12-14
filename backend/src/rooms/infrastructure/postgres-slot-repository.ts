import type { Pool } from "pg";

import type { RoomSlot, SlotRepository } from "../application/slot-repository.ts";

export class PostgresSlotRepository implements SlotRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listForDay(roomId: string, date: string, userId: string | null) {
    const { rows } = await this.pool.query<RoomSlot>(
      `SELECT slot.id, slot.starts_at AS "startsAt", slot.ends_at AS "endsAt",
              CASE WHEN EXISTS (
                       SELECT 1 FROM bookings
                       WHERE cancelled_at IS NULL AND user_id = $3 AND room_id = slot.room_id
                         AND starts_at = slot.starts_at AND ends_at = slot.ends_at
                   ) THEN 'mine'
                   WHEN EXISTS (
                       SELECT 1 FROM bookings
                       WHERE cancelled_at IS NULL AND room_id = slot.room_id
                         AND starts_at < slot.ends_at AND ends_at > slot.starts_at
                   ) OR EXISTS (
                       SELECT 1 FROM schedule_entries
                       WHERE room_id = slot.room_id
                         AND starts_at < slot.ends_at AND ends_at > slot.starts_at
                   ) THEN 'occupied'
                   WHEN slot.starts_at < clock_timestamp() THEN 'past'
                   ELSE 'available'
              END AS status
       FROM room_slots AS slot
       WHERE slot.room_id = $1
         AND slot.starts_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Almaty')
         AND slot.starts_at < (($2::date + 1)::timestamp AT TIME ZONE 'Asia/Almaty')
       ORDER BY slot.starts_at, slot.ends_at, slot.id`,
      [roomId, date, userId],
    );

    return rows;
  }
}
