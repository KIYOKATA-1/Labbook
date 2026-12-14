"use server";

import { revalidatePath } from "next/cache";
import { fetchWithSession } from "../auth/session";

export type BookingFeedback = { status: "success" | "conflict" | "error"; message: string };

export async function bookSlot(roomId: string, slotId: string, subjectName: string): Promise<BookingFeedback> {
  const path = `/rooms/${encodeURIComponent(roomId)}`;
  let response: Response;
  try {
    response = await fetchWithSession(`${path}/slots/${encodeURIComponent(slotId)}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectName }),
    });
  } catch {
    return { status: "error", message: "Не удалось подтвердить бронь. Повторите попытку." };
  }

  if ([201, 404, 409].includes(response.status)) {
    revalidatePath("/rooms");
    revalidatePath(path);
  }

  switch (response.status) {
    case 201:
      return { status: "success", message: "Бронь подтверждена" };
    case 409:
      return { status: "conflict", message: "Этот слот уже занят" };
    case 401:
      return { status: "error", message: "Войдите, чтобы забронировать аудиторию" };
    case 400: {
      const error: unknown = await response.json().catch(() => null);
      const message = error && typeof error === "object" && "message" in error && typeof error.message === "string"
        ? error.message : "Проверьте название предмета";
      return { status: "error", message };
    }
    case 404:
      return { status: "error", message: "Слот больше недоступен" };
    default:
      return { status: "error", message: "Не удалось подтвердить бронь. Повторите попытку." };
  }
}
