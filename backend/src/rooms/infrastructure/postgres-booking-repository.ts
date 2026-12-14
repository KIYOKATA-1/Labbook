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

  create(roomId: string, startsAt: Date, endsAt: Date, userId: string) {
    return this.createLocked(roomId, { startsAt, endsAt }, userId);
  }

  createForSlot(roomId: string, slotId: string, userId: string) {
    return this.createLocked(roomId, slotId, userId);
  }

  private async createLocked(roomId: string, source: Interval | string, userId: string): Promise<CreateBookingResult> {
    const client = await this.pool.connect();
    let committed = false;

    try {
      await client.query("BEGIN ISOLATION LEVEL READ COMMITTED");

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
        `INSERT INTO bookings (id, room_id, starts_at, ends_at, slot_id, user_id)
         SELECT $4, $1, $2, $3, $5, $6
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
        [roomId, startsAt, endsAt, randomUUID(), slotId, userId],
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
