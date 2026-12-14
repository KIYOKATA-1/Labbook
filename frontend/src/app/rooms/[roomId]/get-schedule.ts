import { fetchWithSession } from "../../auth/session";

export interface ScheduleEntry {
  title: string;
  isOwnBooking?: true;
  startsAt: string;
  endsAt: string;
}

type ScheduleResult =
  | { status: "ok"; entries: ScheduleEntry[] }
  | { status: "invalid-date" | "not-found" | "error" };

function isScheduleEntry(value: unknown): value is ScheduleEntry {
  if (typeof value !== "object" || value === null) return false;

  return (
    "title" in value && typeof value.title === "string" &&
    "startsAt" in value && typeof value.startsAt === "string" &&
    "endsAt" in value && typeof value.endsAt === "string" &&
    Date.parse(value.endsAt) > Date.parse(value.startsAt)
  );
}

export async function getSchedule(roomId: string, date: string | string[]): Promise<ScheduleResult> {
  const query = new URLSearchParams();
  for (const value of [date].flat()) query.append("date", value);

  try {
    const response = await fetchWithSession(`/rooms/${encodeURIComponent(roomId)}/schedule?${query}`);

    if (response.status === 404) return { status: "not-found" };
    if (response.status === 400) return { status: "invalid-date" };
    if (!response.ok) return { status: "error" };

    const data: unknown = await response.json();
    return Array.isArray(data) && data.every(isScheduleEntry)
      ? { status: "ok", entries: data }
      : { status: "error" };
  } catch {
    return { status: "error" };
  }
}
