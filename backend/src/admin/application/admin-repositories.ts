import type { Room } from "../../rooms/domain/room.ts";
import type { RoomSlot } from "../../rooms/application/slot-repository.ts";
import type { BookingStatus } from "../../rooms/domain/booking.ts";

export type NewRoom = Omit<Room, "id">;

export interface NewSlot {
  roomId: string;
  date: string;
  start: string;
  end: string;
}

export interface CampusSlot extends RoomSlot {
  roomId: string;
  roomNumber: string;
  building: string;
}

export interface CampusBooking {
  id: string;
  roomNumber: string;
  building: string;
  userName: string | null;
  startsAt: Date;
  endsAt: Date;
  status: BookingStatus;
}

export type SlotCreation =
  | { status: "created"; slot: CampusSlot }
  | { status: "not-found" | "past" | "conflict" };

export interface AdminRoomRepository {
  list(): Promise<readonly Room[]>;
  add(room: NewRoom): Promise<Room | null>;
}

export interface AdminSlotRepository {
  listCampusDay(date: string): Promise<readonly CampusSlot[]>;
  add(slot: NewSlot): Promise<SlotCreation>;
}

export interface AdminBookingRepository {
  listCampusDay(date: string): Promise<readonly CampusBooking[]>;
}
