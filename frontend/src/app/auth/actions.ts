"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fetchWithSession, sessionCookie } from "./session";

export async function login(_state: string, form: FormData): Promise<string> {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string") return "Неверная почта или пароль";

  return authenticate("login", { email, password });
}

export async function register(_state: string, form: FormData): Promise<string> {
  const name = form.get("name");
  const email = form.get("email");
  const password = form.get("password");
  const confirmation = form.get("passwordConfirmation");

  if (typeof name !== "string" || !name.trim()) return "Укажите имя";
  if (typeof email !== "string" || !email.trim()) return "Укажите email";
  if (typeof password !== "string" || !password) return "Укажите пароль";
  if (password !== confirmation) return "Пароли не совпадают";

  return authenticate("register", { name, email, password, passwordConfirmation: confirmation });
}

async function authenticate(mode: "login" | "register", credentials: Record<string, string>): Promise<string> {
  const fallback = mode === "login"
    ? "Не удалось войти. Повторите попытку."
    : "Не удалось зарегистрироваться. Повторите попытку.";
  let response: Response;
  try {
    response = await fetchWithSession(`/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
  } catch {
    return fallback;
  }

  if (mode === "login" && response.status === 401) return "Неверная почта или пароль";
  if (mode === "register" && response.status === 409) return "Аккаунт с таким email уже существует";
  if (mode === "register" && response.status === 400) {
    const error: unknown = await response.json().catch(() => null);
    if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
      return error.message;
    }
    return "Проверьте имя, email и пароль";
  }

  const cookie = response.headers.getSetCookie().find((value) => value.startsWith(`${sessionCookie}=`));
  const token = cookie?.slice(sessionCookie.length + 1).split(";")[0];
  const maxAge = Number(cookie?.match(/;\s*Max-Age=(\d+)/i)?.[1]);
  if (!response.ok || !token || !/^[\w-]{43}$/.test(token) || !(maxAge > 0)) {
    return fallback;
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
