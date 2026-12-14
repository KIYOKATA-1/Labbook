import pg from "pg";
import { insertAdminAccount, prepareAdminAccount } from "../admin-account.ts";

const account = await prepareAdminAccount();
const pool = new pg.Pool({ connectionTimeoutMillis: 2000 });
try {
  const admin = await insertAdminAccount(pool, account);
  console.log(`Created administrator: ${admin.email}`);
} finally {
  await pool.end();
}
