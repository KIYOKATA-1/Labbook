import { cookies } from "next/headers";
import { cache } from "react";
import { fetchApi } from "../rooms/fetch-api";
import { isSessionUser, type SessionState } from "./session-state";

export const sessionCookie = "labbook_session";

export async function fetchWithSession(path: string, options?: RequestInit) {
  const token = (await cookies()).get(sessionCookie)?.value;
  const headers = new Headers(options?.headers);
  if (token && /^[\w-]{43}$/.test(token)) {
    headers.set("Cookie", `${sessionCookie}=${token}`);
  }

  return fetchApi(path, { ...options, headers });
}

export async function loadSession(): Promise<SessionState> {
  try {
    const response = await fetchWithSession("/auth/me");
    if (response.status === 401) return { status: "unauthenticated", user: null };
    if (response.ok) {
      const user: unknown = await response.json();
      if (isSessionUser(user)) return { status: "authenticated", user };
    }
  } catch {
    // Transport failures use the same state as an unexpected API response.
  }

  return { status: "error", user: null };
}

export const getInitialSession = cache(async (): Promise<SessionState> => {
  if (!(await cookies()).has(sessionCookie)) return { status: "unauthenticated", user: null };
  return loadSession();
});

export const getCurrentUser = cache(async () => (await getInitialSession()).user);
