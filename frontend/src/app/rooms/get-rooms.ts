import { fetchApi } from "./fetch-api";

export interface Room {
  id: string;
  number: string;
  building: string;
  capacity: number;
}

function isRoom(value: unknown): value is Room {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value && typeof value.id === "string" &&
    "number" in value && typeof value.number === "string" &&
    "building" in value && typeof value.building === "string" &&
    "capacity" in value && typeof value.capacity === "number" &&
    Number.isInteger(value.capacity) && value.capacity >= 0
  );
}

export async function getRooms(): Promise<Room[] | null> {
  try {
    const response = await fetchApi("/rooms");

    if (!response.ok) return null;

    const data: unknown = await response.json();
    return Array.isArray(data) && data.every(isRoom) ? data : null;
  } catch {
    return null;
  }
}
