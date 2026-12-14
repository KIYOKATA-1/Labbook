import type { Room } from "../domain/room.ts";

export interface RoomRepository {
  list(): Promise<readonly Room[]>;
}
