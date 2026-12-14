"use server";

import { revalidatePath } from "next/cache";
import { fetchWithSession } from "../auth/session";

export type CancelFeedback = { success: boolean; message: string };

export async function cancelBooking(bookingId: string): Promise<CancelFeedback> {
  let response: Response;
  try {
    response = await fetchWithSession(`/bookings/${encodeURIComponent(bookingId)}/cancel`, { method: "PATCH" });
  } catch {
    return { success: false, message: "Не удалось отменить бронь. Повторите попытку." };
  }

  if ([200, 404, 409].includes(response.status)) revalidatePath("/bookings");

  switch (response.status) {
    case 200:
      revalidatePath("/rooms");
      revalidatePath("/rooms/[roomId]", "page");
      return { success: true, message: "Бронь отменена" };
    case 401:
      return { success: false, message: "Войдите, чтобы отменить бронь" };
    case 404:
      return { success: false, message: "Бронь не найдена" };
    case 409:
      return { success: false, message: "Бронь уже началась" };
    default:
      return { success: false, message: "Не удалось отменить бронь. Повторите попытку." };
  }
}
