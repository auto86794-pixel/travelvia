import { timingSafeEqual } from "node:crypto";
import { db } from "../../../admin/db";
import { quote } from "../../../fiok/quote";
import { reason } from "../../../fiok/alert-rule";
import destinations from "../../../destinations.json";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const money = (n: number) => n.toLocaleString("hu-HU") + " Ft";
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET || "";
  const supplied = Buffer.from(req.headers.get("authorization") || ""),
    expected = Buffer.from("Bearer " + secret);
  if (
    secret.trim().length < 32 ||
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  )
    return new Response(null, { status: 401 });
  const key = process.env.BREVO_API_KEY?.trim(),
    sender = process.env.TRAVELVIA_MAIL_FROM?.trim();
  const base = process.env.TRAVELVIA_PUBLIC_URL?.trim() || "";
  if (!key || !sender || !/^https:\/\/(www\.)?travelvia\.hu\/?$/.test(base))
    return Response.json({ error: "mail_config" }, { status: 503 });
  const link = new URL("/fiok#arfigyelo", base).href;
  const sql = db(),
    day = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Europe/Budapest",
    });
  const stop = Date.now() + 32000;
  const stats = {
    checked: 0,
    accepted: 0,
    failed: 0,
    empty: 0,
    unavailable: 0,
    remaining: 0,
  };
  const queue =
    await sql`SELECT w.id FROM travelvia_watches w JOIN travelvia_users u ON u.id=w.user_id WHERE w.alert_mode>0 AND w.start_day>=${day} AND w.alert_day IS DISTINCT FROM ${day} AND u.email_verified_at IS NOT NULL ORDER BY w.alert_day NULLS FIRST,w.created_at LIMIT 100`;
  async function processOne(id: string) {
    const [w] =
      await sql`UPDATE travelvia_watches SET alert_day=${day} WHERE id=${id} AND start_day>=${day} AND alert_mode>0 AND alert_day IS DISTINCT FROM ${day} RETURNING *,checked_at::text AS prior_check,start_day::text AS departure,end_day::text AS arrival`;
    if (!w) return;
    stats.checked++;
    let price = w.history[0]?.price;
    if (w.kind === "flight") {
      const { status, points } = await quote(w);
      await sql`UPDATE travelvia_watches SET checked_at=now(),status=${status},history=CASE WHEN ${status}='ok' THEN ${JSON.stringify(points)}::jsonb || (history - 29) ELSE history END WHERE id=${id} AND (checked_at IS NULL OR checked_at IS NOT DISTINCT FROM ${w.prior_check}::timestamptz)`;
      if (status !== "ok") {
        if (status === "empty") stats.empty++;
        else stats.unavailable++;
        return;
      }
      price = points[0].price;
    }
    if (!Number.isSafeInteger(price) || price <= 0) return;
    const [a] =
      await sql`SELECT u.email,w.alert_mode,w.target,w.alert_price,w.alert_sent FROM travelvia_watches w JOIN travelvia_users u ON u.id=w.user_id WHERE w.id=${id} AND w.alert_mode>0 AND u.email_verified_at IS NOT NULL`;
    if (!a) return;
    const previous = a.alert_price === null ? null : Number(a.alert_price);
    const why = reason(
      a.alert_mode,
      a.target,
      price,
      previous,
      a.alert_sent ? previous : null,
    );
    if (!why) {
      if (!a.alert_sent)
        await sql`UPDATE travelvia_watches SET alert_price=${price} WHERE id=${id} AND alert_mode>0`;
      return;
    }
    const city = destinations.find((d) => d.slug === w.slug)?.name || w.slug;
    const title = why === "target" ? "Elérted a célárat" : "Csökkent az ár";
    const route =
      w.kind === "flight"
        ? w.origin + " → " + city + " · retúrjegy"
        : city + " · saját szállásár: " + w.hotel;
    const textContent = [
      title,
      route,
      w.departure + " – " + w.arrival + " · " + w.people + " fő",
      "Teljes ár: " + money(price),
      "Célár: " + money(a.target),
      previous && price < previous
        ? "Csökkenés: " + money(previous - price)
        : "",
      "Az ár tájékoztató jellegű. Foglalás előtt ellenőrizd a szolgáltatónál.",
      "Árfigyelők és e-mailek kikapcsolása: " + link,
    ]
      .filter(Boolean)
      .join("\n");
    let ok = false;
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(7000),
        headers: { "api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: { name: "TravelVia", email: sender },
          to: [{ email: a.email }],
          subject: "TravelVia · " + city + " · " + money(price),
          textContent,
        }),
      });
      ok = response.ok;
    } catch {}
    if (ok) {
      stats.accepted++;
      await sql`UPDATE travelvia_watches SET alert_sent=now(),alert_price=${price},alert_result='accepted' WHERE id=${id}`;
    } else {
      stats.failed++;
      await sql`UPDATE travelvia_watches SET alert_result='failed' WHERE id=${id}`;
    }
  }
  async function worker() {
    while (queue.length && Date.now() < stop) {
      const row = queue.shift();
      if (!row) break;
      try {
        await processOne(row.id);
      } catch {
        stats.failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  const [left] =
    await sql`SELECT count(*)::int AS n FROM travelvia_watches WHERE alert_mode>0 AND start_day>=${day} AND alert_day IS DISTINCT FROM ${day}`;
  stats.remaining = left.n;
  console.info("[daily-prices]", stats);
  return Response.json(stats, { headers: { "Cache-Control": "no-store" } });
}
