import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
const sessionGlobal = globalThis as typeof globalThis & { bunkbuddySessionKey?: string };
const key = process.env.DEMO_SESSION_SECRET || (sessionGlobal.bunkbuddySessionKey ??= randomBytes(32).toString("hex"));
export function createDemoSession() {
  const expires = String(Date.now() + 8 * 60 * 60 * 1000);
  return expires + "." + createHmac("sha256", key).update(expires).digest("hex");
}
export function validDemoSession(token?: string) {
  if (!token) return false;
  const [expires, signature] = token.split(".");
  if (!signature || Number(expires) < Date.now() || !Number.isFinite(Number(expires))) return false;
  const expected = createHmac("sha256", key).update(expires).digest("hex");
  return signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
