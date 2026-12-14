import pg from "pg";
import { hashPassword } from "../../src/auth/password.ts";

const accounts = [
  { name: "Анна Смирнова", email: "student@labbook.local", role: "student", password: process.env.SEED_STUDENT_PASSWORD },
  { name: "Павел Орлов", email: "admin@labbook.local", role: "admin", password: process.env.SEED_ADMIN_PASSWORD },
];

const pool = new pg.Pool({ connectionTimeoutMillis: 2000 });
try {
  const values = await Promise.all(accounts.map(async ({ name, email, role, password }) => {
    if (!password || password.length > 1024) {
      throw new Error("Set SEED_STUDENT_PASSWORD and SEED_ADMIN_PASSWORD in backend/.env before seeding.");
    }

    return [name, email, await hashPassword(password), role];
  }));
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4), ($5,$6,$7,$8) ON CONFLICT (email) DO NOTHING",
    values.flat(),
  );
  console.log(`Created accounts: ${result.rowCount}`);
} finally {
  await pool.end();
}
