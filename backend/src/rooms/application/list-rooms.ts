import type { RoomRepository } from "./room-repository.ts";

export class ListRooms {
  private readonly repository: RoomRepository;

  constructor(repository: RoomRepository) {
    this.repository = repository;
  }

  execute() {
    return this.repository.list();
  }
}
