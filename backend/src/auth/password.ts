import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const keyLength = 64;

export function isValidPassword(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 1024;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, keyLength) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | undefined) {
  const [salt, expected] = (stored ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const key = await deriveKey(password, salt, keyLength) as Buffer;
  const hash = Buffer.from(expected, "hex");
  return hash.length === key.length && timingSafeEqual(key, hash) && stored !== undefined;
}
