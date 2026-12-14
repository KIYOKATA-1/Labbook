import type { RoomRepository } from "../application/room-repository.ts";
import type { Room } from "../domain/room.ts";

export class InMemoryRoomRepository implements RoomRepository {
  private readonly rooms: readonly Room[] = [
    { id: "a-204", number: "А-204", building: "А", capacity: 24 },
    { id: "b-312", number: "Б-312", building: "Б", capacity: 32 },
  ];

  async list(): Promise<readonly Room[]> {
    return this.rooms;
  }
}
