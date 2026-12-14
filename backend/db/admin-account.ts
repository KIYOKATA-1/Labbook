import type { Pool, PoolClient } from "pg";
import { hashPassword, isValidPassword } from "../src/auth/password.ts";

export async function prepareAdminAccount() {
  const name = process.env.RESET_ADMIN_NAME?.trim();
  const email = process.env.RESET_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.RESET_ADMIN_PASSWORD;

  if (!name || name.length > 100 || /\p{Cc}/u.test(name)) {
    throw new Error("Set RESET_ADMIN_NAME to a valid name.");
  }
  if (!email || email.length > 254 || !/^[^\s@\p{C}]+@[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)+$/u.test(email)) {
    throw new Error("Set RESET_ADMIN_EMAIL to a valid email.");
  }
  if (!isValidPassword(password)) {
    throw new Error("Set RESET_ADMIN_PASSWORD to a non-empty local password.");
  }

  return { name, email, passwordHash: await hashPassword(password) };
}

export async function insertAdminAccount(
  database: Pool | PoolClient,
  { name, email, passwordHash }: Awaited<ReturnType<typeof prepareAdminAccount>>,
) {
  const { rows: [admin] } = await database.query<{ email: string; role: "admin" }>(
    `INSERT INTO public.users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO NOTHING
     RETURNING email, role`,
    [name, email, passwordHash],
  );
  if (!admin) throw new Error("An account with this email already exists.");

  return admin;
}
