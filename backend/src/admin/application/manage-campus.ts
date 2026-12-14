import { isCalendarDate } from "../../rooms/domain/calendar-date.ts";
import type { AdminBookingRepository, AdminRoomRepository, AdminSlotRepository } from "./admin-repositories.ts";

function trimmed(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= maxLength ? text : null;
}

function isClockTime(value: unknown): value is string {
  return typeof value === "string" && value.length === 5 && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export class ManageCampus {
  private readonly rooms: AdminRoomRepository;
  private readonly slots: AdminSlotRepository;
  private readonly bookings: AdminBookingRepository;

  constructor(rooms: AdminRoomRepository, slots: AdminSlotRepository, bookings: AdminBookingRepository) {
    this.rooms = rooms;
    this.slots = slots;
    this.bookings = bookings;
  }

  listRooms() { return this.rooms.list(); }
  listSlots(date: string) { return this.slots.listCampusDay(date); }
  listBookings(date: string) { return this.bookings.listCampusDay(date); }

  async addRoom(roomNumber: unknown, roomBuilding: unknown, capacity: unknown) {
    const number = trimmed(roomNumber, 50);
    const building = trimmed(roomBuilding, 50);
    if (!number || !building || typeof capacity !== "number" ||
        !Number.isInteger(capacity) || capacity < 1 || capacity > 2147483647) {
      return { status: "invalid" } as const;
    }

    const room = await this.rooms.add({ number, building, capacity });
    return room ? { status: "created", room } as const : { status: "conflict" } as const;
  }

  async addSlot(roomId: unknown, date: unknown, start: unknown, end: unknown) {
    if (typeof roomId !== "string" || !roomId ||
        !isCalendarDate(date) || !isClockTime(start) || !isClockTime(end) || start >= end) {
      return { status: "invalid" } as const;
    }

    return this.slots.add({ roomId, date, start, end });
  }
}
