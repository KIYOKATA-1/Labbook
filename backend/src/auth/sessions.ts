import { createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import { verifyPassword } from "./password.ts";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
}

export const sessionLifetimeSeconds = 8 * 60 * 60;

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export class Sessions {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async login(email: string, password: string, previousToken: string | undefined) {
    const { rows: [account] } = await this.pool.query<User & { passwordHash: string }>(
      `SELECT id, name, email, role, password_hash AS "passwordHash" FROM users WHERE email = $1`,
      [email.trim().toLowerCase()],
    );
    if (!(await verifyPassword(password, account?.passwordHash)) || !account) return null;

    const token = randomBytes(32).toString("base64url");
    const { id, name, role, email: normalizedEmail } = account;
    await this.pool.query(
      `WITH removed AS (
         DELETE FROM sessions
         WHERE token_hash = $3 OR (user_id = $2 AND expires_at <= now())
       )
       INSERT INTO sessions (token_hash, user_id, expires_at)
       VALUES ($1, $2, now() + make_interval(secs => $4))`,
      [tokenHash(token), id, previousToken ? tokenHash(previousToken) : null, sessionLifetimeSeconds],
    );

    return { token, user: { id, name, email: normalizedEmail, role } };
  }

  async getUser(token: string | undefined): Promise<User | null> {
    if (!token) return null;
    const { rows } = await this.pool.query<User>(
      `SELECT users.id, users.name, users.email, users.role
       FROM sessions JOIN users ON users.id = sessions.user_id
       WHERE sessions.token_hash = $1 AND sessions.expires_at > now()`,
      [tokenHash(token)],
    );

    return rows[0] ?? null;
  }

  async logout(token: string | undefined) {
    if (token) await this.pool.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash(token)]);
  }
}
