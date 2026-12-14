import { fetchWithSession } from "../auth/session";

export interface MyBooking {
  id: string;
  roomId: string;
  roomNumber: string;
  subjectName: string;
  startsAt: string;
  endsAt: string;
  status: "active" | "in_progress" | "completed" | "cancelled";
}

interface BookingGroups {
  upcoming: MyBooking[];
  inProgress: MyBooking[];
  history: MyBooking[];
}

function isBooking(value: unknown): value is MyBooking {
  if (!value || typeof value !== "object") return false;

  return (
    "id" in value && typeof value.id === "string" &&
    "roomId" in value && typeof value.roomId === "string" &&
    "roomNumber" in value && typeof value.roomNumber === "string" &&
    "subjectName" in value && typeof value.subjectName === "string" &&
    "startsAt" in value && typeof value.startsAt === "string" &&
    "endsAt" in value && typeof value.endsAt === "string" &&
    Date.parse(value.endsAt) > Date.parse(value.startsAt) &&
    "status" in value && ["active", "in_progress", "completed", "cancelled"].includes(String(value.status))
  );
}

function isBookingList(value: unknown): value is MyBooking[] {
  return Array.isArray(value) && value.every(isBooking);
}

export async function getBookings(): Promise<BookingGroups | "unauthorized" | "error"> {
  try {
    const response = await fetchWithSession("/bookings/me");
    if (response.status === 401) return "unauthorized";
    if (!response.ok) return "error";

    const data: unknown = await response.json();
    if (data && typeof data === "object" &&
        "upcoming" in data && isBookingList(data.upcoming) &&
        "inProgress" in data && isBookingList(data.inProgress) &&
        "history" in data && isBookingList(data.history)) {
      return { upcoming: data.upcoming, inProgress: data.inProgress, history: data.history };
    }
    return "error";
  } catch {
    return "error";
  }
}
