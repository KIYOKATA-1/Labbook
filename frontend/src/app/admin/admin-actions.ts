"use server";

import { revalidatePath } from "next/cache";
import { fetchWithSession } from "../auth/session";

export async function createAdminRecord(kind: "rooms" | "slots", form: FormData) {
  if (kind !== "rooms" && kind !== "slots") return { success: false, message: "Неизвестный раздел" };

  const body = kind === "rooms"
    ? { number: form.get("number"), building: form.get("building"), capacity: Number(form.get("capacity")) }
    : { roomId: form.get("roomId"), date: form.get("date"), start: form.get("start"), end: form.get("end") };

  try {
    const response = await fetchWithSession(`/admin/${kind}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.status === 201) {
      revalidatePath("/admin");
      revalidatePath("/rooms");
      revalidatePath("/rooms/[roomId]", "page");
      return { success: true, message: kind === "rooms" ? "Аудитория добавлена" : "Слот добавлен" };
    }

    const error: unknown = await response.json().catch(() => null);
    if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
      return { success: false, message: error.message };
    }
  } catch {
    // Use the same fallback when the API is unreachable.
  }

  return { success: false, message: "Не удалось сохранить. Повторите попытку." };
}
