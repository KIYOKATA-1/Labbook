import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import type { BookingRepository, CreateBookingResult } from "../application/booking-repository.ts";
import type { CancelBookingResult, MyBookingsRepository } from "../application/my-bookings-repository.ts";
import type { Booking, MyBooking } from "../domain/booking.ts";

import type { CampusBooking } from "../../admin/application/admin-repositories.ts";
import { beginRoomTransaction, releaseTransaction } from "./room-transaction.ts";

const bookingStatus = `CASE WHEN booking.cancelled_at IS NOT NULL THEN 'cancelled'
                            WHEN booking.ends_at <= now() THEN 'completed'
                            WHEN booking.starts_at <= now() THEN 'in_progress'
                            ELSE 'active' END`;
const bookingFields = `booking.id, booking.room_id AS "roomId", room.number AS "roomNumber",
                       COALESCE(booking.subject_name, 'Забронировано') AS "subjectName", booking.starts_at AS "startsAt", booking.ends_at AS "endsAt"`;

type Interval = Pick<Booking, "startsAt" | "endsAt">;

export class PostgresBookingRepository implements BookingRepository, MyBookingsRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  create(roomId: string, startsAt: Date, endsAt: Date, userId: string, subjectName: string) {
    return this.createLocked(roomId, { startsAt, endsAt }, userId, subjectName);
  }

  createForSlot(roomId: string, slotId: string, userId: string, subjectName: string) {
    return this.createLocked(roomId, slotId, userId, subjectName);
  }

  async listByUser(userId: string) {
    const { rows } = await this.pool.query<MyBooking>(
      `SELECT ${bookingFields},
              ${bookingStatus} AS status
       FROM bookings AS booking JOIN rooms AS room ON room.id = booking.room_id
       WHERE booking.user_id = $1
       ORDER BY booking.starts_at, booking.id`,
      [userId],
    );

    return rows;
  }

  async listCampusDay(date: string) {
    const { rows } = await this.pool.query<CampusBooking>(
      `SELECT ${bookingFields}, users.name AS "userName", ${bookingStatus} AS status
       FROM bookings AS booking
       JOIN rooms AS room ON room.id = booking.room_id
       LEFT JOIN users ON users.id = booking.user_id
       WHERE booking.starts_at < (($1::date + 1)::timestamp AT TIME ZONE 'Asia/Almaty')
         AND booking.ends_at > ($1::date::timestamp AT TIME ZONE 'Asia/Almaty')
       ORDER BY booking.starts_at, booking.id`,
      [date],
    );

    return rows;
  }

  async cancel(bookingId: string, userId: string): Promise<CancelBookingResult> {
    const client = await this.pool.connect();
    let committed = false;

    try {
      await client.query("BEGIN");
      const { rows: [booking] } = await client.query<MyBooking>(
        `SELECT ${bookingFields},
                CASE WHEN booking.cancelled_at IS NULL THEN 'active' ELSE 'cancelled' END AS status
         FROM bookings AS booking JOIN rooms AS room ON room.id = booking.room_id
         WHERE booking.id = $1 AND booking.user_id = $2
         FOR UPDATE OF booking`,
        [bookingId, userId],
      );

      if (!booking) return { status: "not-found" };
      if (booking.status === "cancelled") return { status: "cancelled", booking };

      const result = await client.query(
        `UPDATE bookings SET cancelled_at = clock_timestamp()
         WHERE id = $1 AND starts_at > clock_timestamp()`,
        [bookingId],
      );
      if (result.rowCount === 0) return { status: "started" };

      await client.query("COMMIT");
      committed = true;
      return { status: "cancelled", booking: { ...booking, status: "cancelled" } };
    } finally {
      await releaseTransaction(client, committed);
    }
  }

  private async createLocked(roomId: string, source: Interval | string, userId: string, subjectName: string): Promise<CreateBookingResult> {
    const client = await this.pool.connect();
    let committed = false;

    try {
      const room = await beginRoomTransaction(client, roomId);
      if (!room) return { status: "not-found" };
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
        `INSERT INTO bookings (id, room_id, starts_at, ends_at, slot_id, user_id, subject_name)
         SELECT $4, $1, $2, $3, $5, $6, $7
         WHERE NOT EXISTS (
           SELECT 1 FROM schedule_entries
           WHERE room_id = $1 AND starts_at < $3 AND ends_at > $2
         ) AND NOT EXISTS (
           SELECT 1 FROM bookings
           WHERE cancelled_at IS NULL AND room_id = $1 AND starts_at < $3 AND ends_at > $2
         )
         ON CONFLICT (slot_id) WHERE cancelled_at IS NULL DO NOTHING
         RETURNING id, room_id AS "roomId", starts_at AS "startsAt",
                   ends_at AS "endsAt", created_at AS "createdAt", subject_name AS "subjectName"`,
        [roomId, startsAt, endsAt, randomUUID(), slotId, userId, subjectName],
      );

      if (rows.length === 0) return { status: "conflict" };

      if (startsAt.getTime() < Date.now()) return { status: "invalid-time" };

      await client.query("COMMIT");
      committed = true;
      return { status: "created", booking: rows[0] };
    } finally {
      await releaseTransaction(client, committed);
    }
  }
}
