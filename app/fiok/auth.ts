import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "../admin/db";
const derive = promisify(scrypt);
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export async function hashPassword(p: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + ((await derive(p, salt, 64)) as Buffer).toString("hex");
}
export async function verify(p: string, h: string) {
  const [salt, hex] = h.split(":");
  if (!salt || !hex) return false;
  const a = (await derive(p, salt, 64)) as Buffer,
    b = Buffer.from(hex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function current() {
  const token = (await cookies()).get("tv_user")?.value;
  if (!token) return null;
  const sql = db();
  const rows =
    await sql`SELECT u.id,u.email,to_jsonb(u)->'travel_preferences' AS preferences FROM travelvia_users u JOIN travelvia_sessions s ON s.user_id=u.id WHERE s.token_hash=${digest(token)} AND s.expires_at>now() AND u.email_verified_at IS NOT NULL`;
  return rows[0] || null;
}
export async function session(id: string, passwordHash: string) {
  const token = randomBytes(32).toString("hex");
  const sql = db();
  await sql`DELETE FROM travelvia_sessions WHERE expires_at<=now()`;
  const created =
    await sql`INSERT INTO travelvia_sessions(token_hash,user_id,expires_at) SELECT ${digest(token)},id,now()+interval '7 days' FROM travelvia_users WHERE id=${id} AND password_hash=${passwordHash} AND email_verified_at IS NOT NULL RETURNING user_id`;
  if (!created.length) return;
  (await cookies()).set("tv_user", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 604800,
  });
}
