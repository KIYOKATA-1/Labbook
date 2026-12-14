import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import type { BookingRepository, CreateBookingResult } from "../application/booking-repository.ts";
import type { Booking } from "../domain/booking.ts";

type Interval = Pick<Booking, "startsAt" | "endsAt">;

export class PostgresBookingRepository implements BookingRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  create(roomId: string, startsAt: Date, endsAt: Date) {
    return this.createLocked(roomId, { startsAt, endsAt });
  }

  createForSlot(roomId: string, slotId: string) {
    return this.createLocked(roomId, slotId);
  }

  private async createLocked(roomId: string, source: Interval | string): Promise<CreateBookingResult> {
    const client = await this.pool.connect();
    let committed = false;

    try {
      await client.query("BEGIN ISOLATION LEVEL READ COMMITTED");
      // A separate statement after the lock sees the previous writer's committed booking.
      const room = await client.query("SELECT id FROM rooms WHERE id = $1 FOR UPDATE", [roomId]);
      if (room.rowCount === 0) return { status: "not-found" };
      let interval;
      let slotId = null;
      if (typeof source === "string") {
        slotId = source;
        const slot = await client.query<Interval>(
          `SELECT starts_at AS "startsAt", ends_at AS "endsAt" FROM room_slots
           WHERE id = $1 AND room_id = $2 FOR SHARE`,
          [slotId, roomId],
        );
        interval = slot.rows[0];
        if (!interval) return { status: "not-found" };
      } else {
        interval = source;
      }

      const { startsAt, endsAt } = interval;
      if (!slotId && startsAt.getTime() < Date.now()) return { status: "invalid-time" };

      const { rows } = await client.query<Booking>(
        `INSERT INTO bookings (id, room_id, starts_at, ends_at, slot_id)
         SELECT $4, $1, $2, $3, $5
         WHERE NOT EXISTS (
           SELECT 1 FROM schedule_entries
           WHERE room_id = $1 AND starts_at < $3 AND ends_at > $2
         ) AND NOT EXISTS (
           SELECT 1 FROM bookings
           WHERE room_id = $1 AND starts_at < $3 AND ends_at > $2
         )
         ON CONFLICT (slot_id) DO NOTHING
         RETURNING id, room_id AS "roomId", starts_at AS "startsAt",
                   ends_at AS "endsAt", created_at AS "createdAt"`,
        [roomId, startsAt, endsAt, randomUUID(), slotId],
      );

      if (rows.length === 0) return { status: "conflict" };

      if (startsAt.getTime() < Date.now()) return { status: "invalid-time" };

      await client.query("COMMIT");
      committed = true;
      return { status: "created", booking: rows[0] };
    } finally {
      if (committed) {
        client.release();
      } else {
        try {
          await client.query("ROLLBACK");
          client.release();
        } catch (error) {
          client.release(true);
          throw error;
        }
      }
    }
  }
}
