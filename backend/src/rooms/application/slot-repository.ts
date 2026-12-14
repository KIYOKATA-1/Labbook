export interface RoomSlot {
  id: string;
  startsAt: Date;
  endsAt: Date;
  status: "available" | "occupied" | "past" | "mine";
}

export interface SlotRepository {
  listForDay(roomId: string, date: string, userId: string | null): Promise<readonly RoomSlot[]>;
}
