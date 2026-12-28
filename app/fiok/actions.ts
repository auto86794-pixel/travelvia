"use server";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../admin/db";
import { current, digest, hashPassword, verify, session } from "./auth";
import { sendAccountLink } from "./mail";
import destinations from "../destinations.json";
const val = (f: FormData, k: string) => String(f.get(k) || "").trim();
const fail = () => redirect("/fiok?error=1");
async function limit(key: string) {
  const sql = db();
  const r =
    await sql`INSERT INTO travelvia_login_limits(key,attempts,expires_at) VALUES (${digest(key)},1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN travelvia_login_limits.expires_at<=now() THEN 1 ELSE travelvia_login_limits.attempts+1 END, expires_at=CASE WHEN travelvia_login_limits.expires_at<=now() THEN now()+interval '15 minutes' ELSE travelvia_login_limits.expires_at END RETURNING attempts`;
  return Number(r[0].attempts) <= 8;
}
export async function access(f: FormData) {
  const email = val(f, "email").toLowerCase(),
    p = String(f.get("password") || "");
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    p.length < 12 ||
    p.length > 128
  )
    fail();
  const ip = (await headers()).get("x-vercel-forwarded-for") || "unknown";
  if (!(await limit("ip:" + ip)) || !(await limit("email:" + email))) fail();
  const sql = db();
  let id: string;
  if (val(f, "mode") === "register") {
    if (val(f, "consent") !== "on") fail();
    id = randomUUID();
    const h = await hashPassword(p);
    const r =
      await sql`INSERT INTO travelvia_users(id,email,password_hash) VALUES (${id},${email},${h}) ON CONFLICT(email) DO NOTHING RETURNING id`;
    if (r.length) {
      try {
        await sendAccountLink(id, email, "verify");
      } catch {
        redirect("/fiok?mailerror=1");
      }
    }
    redirect("/fiok?sent=1");
  } else {
    const r =
      await sql`SELECT id,password_hash,email_verified_at FROM travelvia_users WHERE lower(trim(email))=${email}`;
    if (!r.length || !(await verify(p, r[0].password_hash))) fail();
    if (!r[0].email_verified_at) redirect("/fiok?unverified=1");
    id = r[0].id;
    await session(id, r[0].password_hash);
  }
  redirect("/fiok");
}
async function user() {
  const u = await current();
  if (!u) redirect("/fiok");
  return u;
}
export async function logout() {
  const c = await cookies();
  const t = c.get("tv_user")?.value;
  if (t) {
    const sql = db();
    await sql`DELETE FROM travelvia_sessions WHERE token_hash=${digest(t)}`;
  }
  c.delete("tv_user");
  redirect("/fiok");
}
export async function favorite(f: FormData) {
  const u = await user(),
    slug = val(f, "slug");
  if (!destinations.some((d) => d.slug === slug)) fail();
  const sql = db();
  if (val(f, "remove") === "1")
    await sql`DELETE FROM travelvia_favorites WHERE user_id=${u.id} AND slug=${slug}`;
  else
    await sql`INSERT INTO travelvia_favorites(user_id,slug) VALUES (${u.id},${slug}) ON CONFLICT DO NOTHING`;
  redirect("/fiok");
}
export async function trip(f: FormData) {
  const u = await user(),
    destination = val(f, "destination"),
    departure = val(f, "departure"),
    budget = Number(val(f, "budget"));
  if (
    !destination ||
    destination.length > 120 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(departure) ||
    !Number.isFinite(Date.parse(departure)) ||
    new Date(departure).toISOString().slice(0, 10) !== departure ||
    !Number.isInteger(budget) ||
    budget < 0 ||
    budget > 1000000000
  )
    fail();
  const sql = db();
  await sql`INSERT INTO travelvia_trips(id,user_id,destination,departure,budget,notes) VALUES (${randomUUID()},${u.id},${destination},${departure},${budget},${val(f, "notes").slice(0, 2000)})`;
  redirect("/fiok");
}
export async function updateTrip(f: FormData) {
  const u = await user(),
    id = val(f, "id");
  if (!/^[0-9a-f-]{36}$/.test(id)) fail();
  const sql = db();
  if (val(f, "remove") === "1")
    await sql`DELETE FROM travelvia_trips WHERE id=${id} AND user_id=${u.id}`;
  else
    await sql`UPDATE travelvia_trips SET checklist=${JSON.stringify(["documents", "hotel", "flight", "insurance"].filter((k) => f.get(k) === "on"))}::jsonb WHERE id=${id} AND user_id=${u.id}`;
  redirect("/fiok");
}
export async function logoutAll() {
  const u = await user(),
    sql = db();
  await sql`DELETE FROM travelvia_sessions WHERE user_id=${u.id}`;
  (await cookies()).delete("tv_user");
  redirect("/fiok?signedout=1");
}
export async function deleteAccount(f: FormData) {
  const u = await user(),
    sql = db(),
    p = String(f.get("password") || "");
  if (
    f.get("confirmDelete") !== "on" ||
    p.length > 128 ||
    !(await limit("delete:" + u.id))
  )
    fail();
  const [row] =
    await sql`SELECT password_hash FROM travelvia_users WHERE id=${u.id}`;
  if (!row || !(await verify(p, row.password_hash))) fail();
  const result =
    await sql`DELETE FROM travelvia_users WHERE id=${u.id} AND password_hash=${row.password_hash} RETURNING id`;
  if (!result.length) fail();
  (await cookies()).delete("tv_user");
  redirect("/fiok?deleted=1");
}
export async function requestLink(f: FormData) {
  const email = val(f, "email").toLowerCase(),
    purpose = val(f, "purpose") === "reset" ? "reset" : "verify";
  const ip = (await headers()).get("x-vercel-forwarded-for") || "unknown";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) fail();
  if (!(await limit("mail-ip:" + ip)) || !(await limit("mail:" + email)))
    redirect("/fiok?ratelimited=1");
  const sql = db();
  const r =
    await sql`SELECT id,email_verified_at FROM travelvia_users WHERE lower(trim(email))=${email}`;
  if (r.length && (purpose === "reset" || !r[0].email_verified_at)) {
    try {
      await sendAccountLink(r[0].id, email, purpose);
    } catch {
      console.error("[account-mail] request failed");
    }
  }
  redirect("/fiok?sent=1");
}
export async function consumeLink(f: FormData) {
  const token = val(f, "token"),
    purpose = val(f, "purpose");
  if (!/^[a-f0-9]{64}$/.test(token) || !["verify", "reset"].includes(purpose))
    fail();
  const sql = db();
  if (purpose === "verify") {
    const r =
      await sql`WITH used AS (DELETE FROM travelvia_account_tokens_242 WHERE token_hash=${digest(token)} AND purpose='verify' AND expires_at>now() RETURNING user_id)  , changed AS (UPDATE travelvia_users SET email_verified_at=now() WHERE email_verified_at IS NULL AND id IN (SELECT user_id FROM used) RETURNING id), revoked AS (DELETE FROM travelvia_sessions WHERE user_id IN (SELECT id FROM changed)), others AS (DELETE FROM travelvia_account_tokens_242 WHERE user_id IN (SELECT id FROM changed) AND token_hash<>${digest(token)} AND purpose='verify') SELECT id FROM changed`;
    if (!r.length) redirect("/fiok?invalidlink=1");
  } else {
    const p = String(f.get("password") || "");
    if (p.length < 12 || p.length > 128 || p !== String(f.get("confirm") || ""))
      fail();
    const h = await hashPassword(p);
    const r =
      await sql`WITH used AS (DELETE FROM travelvia_account_tokens_242 WHERE token_hash=${digest(token)} AND purpose='reset' AND expires_at>now() RETURNING user_id), changed AS (UPDATE travelvia_users SET password_hash=${h},email_verified_at=COALESCE(email_verified_at,now()) WHERE id IN (SELECT user_id FROM used) RETURNING id), revoked AS (DELETE FROM travelvia_sessions WHERE user_id IN (SELECT id FROM changed)), other_tokens AS (DELETE FROM travelvia_account_tokens_242 WHERE user_id IN (SELECT id FROM changed) AND token_hash<>${digest(token)}) SELECT id FROM changed`;
    if (!r.length) redirect("/fiok?invalidlink=1");
    (await cookies()).delete("tv_user");
    redirect("/fiok?resetdone=1");
  }
  redirect("/fiok?verified=1");
}

import { valid, type Profile } from "./ranking";
export async function savePreferences(p: Profile | null) {
  const u = await user();
  if (
    p !== null &&
    !valid(
      p,
      new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Budapest" }),
    )
  )
    return false;
  try {
    const sql = db();
    const value = p
      ? JSON.stringify({
          origin: p.origin,
          start: p.start,
          end: p.end,
          people: p.people,
          budget: p.budget,
          rate: p.rate,
          style: p.style,
          countries: p.countries,
        })
      : null;
    const rows =
      await sql`UPDATE travelvia_users SET travel_preferences=${value}::jsonb WHERE id=${u.id} RETURNING id`;
    return rows.length === 1;
  } catch {
    return false;
  }
}
