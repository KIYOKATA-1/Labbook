"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fetchWithSession, sessionCookie } from "./session";

export async function login(_state: string, form: FormData): Promise<string> {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string") return "Неверная почта или пароль";

  let response: Response;
  try {
    response = await fetchWithSession("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return "Не удалось войти. Повторите попытку.";
  }

  if (response.status === 401) return "Неверная почта или пароль";
  const cookie = response.headers.getSetCookie().find((value) => value.startsWith(`${sessionCookie}=`));
  const token = cookie?.slice(sessionCookie.length + 1).split(";")[0];
  const maxAge = Number(cookie?.match(/;\s*Max-Age=(\d+)/i)?.[1]);
  if (!response.ok || !token || !/^[\w-]{43}$/.test(token) || !(maxAge > 0)) {
    return "Не удалось войти. Повторите попытку.";
  }

  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: /;\s*Secure(?:;|$)/i.test(cookie ?? ""),
    path: "/",
    maxAge,
  });
  redirect("/rooms");
}

export async function logout(): Promise<string> {
  try {
    const response = await fetchWithSession("/auth/logout", { method: "POST" });
    if (!response.ok) return "Не удалось выйти. Повторите попытку.";
  } catch {
    return "Не удалось выйти. Повторите попытку.";
  }

  (await cookies()).delete(sessionCookie);
  redirect("/login");
}
