import { fetchWithSession } from "../auth/session";
import type { Room } from "../rooms/get-rooms";

export interface CampusSlot {
  id: string;
  roomNumber: string;
  building: string;
  startsAt: string;
  endsAt: string;
  status: "available" | "occupied" | "past";
}

export interface CampusBooking {
  id: string;
  roomNumber: string;
  building: string;
  startsAt: string;
  endsAt: string;
  status: "active" | "in_progress" | "completed" | "cancelled";
  userName: string | null;
}

interface AdminLists {
  rooms: Room[];
  slots: CampusSlot[];
  bookings: CampusBooking[];
}

export async function getAdminList<T extends keyof AdminLists>(kind: T, date?: string): Promise<AdminLists[T] | null> {
  try {
    const query = date ? `?${new URLSearchParams({ date })}` : "";
    const response = await fetchWithSession(`/admin/${kind}${query}`);
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
