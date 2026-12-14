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
      "SELECT id, number, building, capacity FROM rooms ORDER BY id",
    );

    return result.rows;
  }
}
