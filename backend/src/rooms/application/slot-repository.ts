export interface RoomSlot {
  id: string;
  startsAt: Date;
  endsAt: Date;
  status: "available" | "occupied" | "past";
}

export interface SlotRepository {
  listForDay(roomId: string, date: string): Promise<readonly RoomSlot[]>;
}
