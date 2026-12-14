import { randomUUID } from "node:crypto";
import type { NewRoom } from "../../admin/application/admin-repositories.ts";
import type { Pool } from "pg";
import type { RoomRepository } from "../application/room-repository.ts";
import type { Room } from "../domain/room.ts";

export class PostgresRoomRepository implements RoomRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async list(): Promise<readonly Room[]> {
    const result = await this.pool.query<Room>(
      "SELECT id, number FROM rooms ORDER BY number, id",
    );

    return result.rows;
  }

  async add(room: NewRoom): Promise<Room | null> {
    const { rows } = await this.pool.query<Room>(
      `INSERT INTO rooms (id, number) VALUES ($1, $2)
       ON CONFLICT (number) DO NOTHING
       RETURNING id, number`,
      [randomUUID(), room.number],
    );

    return rows[0] ?? null;
  }
}
