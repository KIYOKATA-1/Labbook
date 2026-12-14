export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
}

export type SessionState =
  | { status: "authenticated"; user: SessionUser }
  | { status: "loading" | "unauthenticated" | "error"; user: null };

export function isSessionUser(value: unknown): value is SessionUser {
  return value !== null && typeof value === "object" &&
    "id" in value && typeof value.id === "string" &&
    "name" in value && typeof value.name === "string" &&
    "email" in value && typeof value.email === "string" &&
    "role" in value && (value.role === "student" || value.role === "admin");
}
