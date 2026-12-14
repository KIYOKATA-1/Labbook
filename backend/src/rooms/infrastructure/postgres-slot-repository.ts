import type { Pool } from "pg";
import type { CampusSlot, NewSlot, SlotCreation } from "../../admin/application/admin-repositories.ts";
import type { RoomSlot, SlotRepository } from "../application/slot-repository.ts";
import { beginRoomTransaction, releaseTransaction } from "./room-transaction.ts";

const slotFields = `slot.id, slot.starts_at AS "startsAt", slot.ends_at AS "endsAt"`;
const slotStatus = `WHEN EXISTS (
                       SELECT 1 FROM bookings
                       WHERE cancelled_at IS NULL AND room_id = slot.room_id
                         AND starts_at < slot.ends_at AND ends_at > slot.starts_at
                   ) OR EXISTS (
                       SELECT 1 FROM schedule_entries
                       WHERE room_id = slot.room_id
                         AND starts_at < slot.ends_at AND ends_at > slot.starts_at
                   ) THEN 'occupied'
                   WHEN slot.starts_at <= clock_timestamp() THEN 'past'
                   ELSE 'available'`;

export class PostgresSlotRepository implements SlotRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listForDay(roomId: string, date: string, userId: string | null) {
    const { rows } = await this.pool.query<RoomSlot>(
      `SELECT ${slotFields},
              CASE WHEN EXISTS (
                       SELECT 1 FROM bookings
                       WHERE cancelled_at IS NULL AND user_id = $3 AND room_id = slot.room_id
                         AND starts_at = slot.starts_at AND ends_at = slot.ends_at
                   ) THEN 'mine'
                   ${slotStatus}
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

  async listCampusDay(date: string) {
    const { rows } = await this.pool.query<CampusSlot>(
      `SELECT ${slotFields}, room.id AS "roomId", room.number AS "roomNumber", room.building,
              CASE ${slotStatus} END AS status
       FROM room_slots AS slot JOIN rooms AS room ON room.id = slot.room_id
       WHERE slot.starts_at >= ($1::date::timestamp AT TIME ZONE 'Asia/Almaty')
         AND slot.starts_at < (($1::date + 1)::timestamp AT TIME ZONE 'Asia/Almaty')
       ORDER BY slot.starts_at, room.number, slot.id`,
      [date],
    );

    return rows;
  }

  async add({ roomId, date, start, end }: NewSlot): Promise<SlotCreation> {
    const client = await this.pool.connect();
    let committed = false;
    try {
      const room = await beginRoomTransaction(client, roomId);
      if (!room) return { status: "not-found" };

      const { rows: [interval] } = await client.query<{ startsAt: Date; endsAt: Date; future: boolean }>(
        `SELECT starts_at AS "startsAt", ends_at AS "endsAt",
                starts_at > clock_timestamp() AND ends_at > starts_at AS future
         FROM (
           SELECT ($1::date + $2::time) AT TIME ZONE 'Asia/Almaty' AS starts_at,
                  ($1::date + $3::time) AT TIME ZONE 'Asia/Almaty' AS ends_at
         ) AS bounds`,
        [date, start, end],
      );
      if (!interval.future) return { status: "past" };

      const { startsAt, endsAt } = interval;
      const { rows: [inserted] } = await client.query<RoomSlot & { future: boolean }>(
        `INSERT INTO room_slots AS slot (room_id, starts_at, ends_at)
         SELECT $1, $2, $3
         WHERE NOT EXISTS (
           SELECT 1 FROM room_slots WHERE room_id = $1 AND starts_at < $3 AND ends_at > $2
         ) AND NOT EXISTS (
           SELECT 1 FROM schedule_entries WHERE room_id = $1 AND starts_at < $3 AND ends_at > $2
         )
         ON CONFLICT (room_id, starts_at, ends_at) DO NOTHING
         RETURNING ${slotFields}, CASE ${slotStatus} END AS status,
                   slot.starts_at > clock_timestamp() AS future`,
        [roomId, startsAt, endsAt],
      );
      if (!inserted) return { status: "conflict" };
      const { future, ...slot } = inserted;
      if (!future) return { status: "past" };

      await client.query("COMMIT");
      committed = true;
      return { status: "created", slot: { ...slot, roomId, roomNumber: room.number, building: room.building } };
    } finally {
      await releaseTransaction(client, committed);
    }
  }
}
