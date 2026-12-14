import type { PoolClient } from "pg";

export async function beginRoomTransaction(client: PoolClient, roomId: string) {
  await client.query("BEGIN ISOLATION LEVEL READ COMMITTED");
  const result = await client.query<{ number: string; building: string }>(
    "SELECT number, building FROM rooms WHERE id = $1 FOR UPDATE",
    [roomId],
  );

  return result.rows[0];
}

export async function releaseTransaction(client: PoolClient, committed: boolean) {
  try {
    if (!committed) await client.query("ROLLBACK");
  } catch (error) {
    client.release(true);
    throw error;
  }
  client.release();
}
