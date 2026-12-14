import { cookies } from "next/headers";
import { cache } from "react";
import { fetchApi } from "../rooms/fetch-api";

export const sessionCookie = "labbook_session";

export async function fetchWithSession(path: string, options?: RequestInit) {
  const token = (await cookies()).get(sessionCookie)?.value;
  const headers = new Headers(options?.headers);
  if (token && /^[\w-]{43}$/.test(token)) {
    headers.set("Cookie", `${sessionCookie}=${token}`);
  }

  return fetchApi(path, { ...options, headers });
}

export const getCurrentUser = cache(async (): Promise<{ name: string; role: "student" | "admin" } | null> => {
  if (!(await cookies()).has(sessionCookie)) return null;

  try {
    const response = await fetchWithSession("/auth/me");
    if (!response.ok) return null;

    const user: unknown = await response.json();
    return user !== null && typeof user === "object" && "name" in user && typeof user.name === "string" &&
      "role" in user && (user.role === "student" || user.role === "admin")
      ? { name: user.name, role: user.role }
      : null;
  } catch {
    return null;
  }
});
