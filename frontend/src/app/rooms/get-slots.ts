import { fetchWithSession } from "../auth/session";

export interface RoomSlot {
  id: string;
  startsAt: string;
  endsAt: string;
  status: "available" | "occupied" | "past" | "mine";
}

function isRoomSlot(value: unknown): value is RoomSlot {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value && typeof value.id === "string" &&
    "startsAt" in value && typeof value.startsAt === "string" &&
    "endsAt" in value && typeof value.endsAt === "string" &&
    Date.parse(value.endsAt) > Date.parse(value.startsAt) &&
    "status" in value && (value.status === "available" || value.status === "occupied" || value.status === "past" || value.status === "mine")
  );
}

export async function getSlots(roomId: string, date: string) {
  try {
    const query = new URLSearchParams({ date });
    const response = await fetchWithSession(`/rooms/${encodeURIComponent(roomId)}/slots?${query}`);
    if (!response.ok) return null;
    const data: unknown = await response.json();
    return Array.isArray(data) && data.every(isRoomSlot) ? data : null;
  } catch {
    return null;
  }
}
