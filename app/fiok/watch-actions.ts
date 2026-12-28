"use server";
import { randomUUID } from "node:crypto";
import { current } from "./auth";
import { db } from "../admin/db";
import { GET as fares } from "../api/flights/route";
import destinations from "../destinations.json";
import { codes } from "./codes";
import { airports, valid, type Profile } from "./ranking";
export type Point = { at: string; price: number };
export type Watch = {
  id: string;
  kind: "flight" | "hotel";
  slug: string;
  origin: string;
  start: string;
  end: string;
  people: number;
  hotel: string;
  target: number;
  history: Point[];
  checked: string | null;
  status: string;
};
const amount = (x: number) => Number.isInteger(x) && x > 0 && x <= 1000000000;
export async function watches(
  op: "list" | "create" | "check" | "record" | "delete" | "target",
  id = "",
  input?: Profile & {
    kind: string;
    slug: string;
    target: number;
    hotel: string;
  },
  value = 0,
): Promise<{ items?: Watch[]; message: string }> {
  const user = await current();
  if (!user) return { message: "Jelentkezz be újra." };
  const uid = user.id,
    sql = db(),
    today = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Europe/Budapest",
    });
  let message = "";
  try {
    if (op === "create") {
      if (
        !input ||
        !valid(input, today) ||
        !amount(input.target) ||
        !["flight", "hotel"].includes(input.kind)
      )
        return { message: "Ellenőrizd a dátumokat, a létszámot és a célárat." };
      const { slug, kind, origin, start, end, people, target } = input;
      const hotel = kind === "hotel" ? String(input.hotel || "").trim() : "";
      const dest = destinations.find((d) => d.slug === slug);
      if (
        !dest ||
        (kind === "flight"
          ? !codes[slug] || airports[origin] === dest.name
          : !hotel || hotel.length > 100 || !amount(value))
      )
        return { message: "Ellenőrizd az útvonalat vagy a szállás adatait." };
      const history = hotel
        ? [{ at: new Date().toISOString(), price: value }]
        : [];
      const result =
        await sql`INSERT INTO travelvia_watches(id,user_id,kind,slug,origin,start_day,end_day,people,hotel,target,history) SELECT ${randomUUID()},${uid},${kind},${slug},${hotel ? "" : origin},${start},${end},${people},${hotel},${target},${JSON.stringify(history)}::jsonb WHERE (SELECT count(*) FROM travelvia_watches WHERE user_id=${uid})<30 ON CONFLICT DO NOTHING RETURNING id`;
      message = result.length
        ? "Árfigyelő mentve."
        : "Ezt az utat már figyeled, vagy elérted a 30 figyelőt.";
    } else if (op !== "list") {
      if (!/^[a-f0-9-]{36}$/.test(id))
        return { message: "Érvénytelen azonosító." };
      if (op === "delete")
        await sql`DELETE FROM travelvia_watches WHERE user_id=${uid} AND id=${id}`;
      else if (op === "target" && amount(value))
        await sql`UPDATE travelvia_watches SET target=${value} WHERE id=${id} AND user_id=${uid}`;
      else if (op === "record" && amount(value)) {
        const point = JSON.stringify([
          { at: new Date().toISOString(), price: value },
        ]);
        await sql`UPDATE travelvia_watches SET history=${point}::jsonb || (history - 29) WHERE id=${id} AND user_id=${uid} AND kind='hotel' AND start_day>=${today}`;
      } else if (op === "check") {
        const [w] =
          await sql`UPDATE travelvia_watches SET checked_at=now(),status='pending' WHERE user_id=${uid} AND id=${id} AND kind='flight' AND start_day>=${today} AND (checked_at IS NULL OR checked_at<now()-interval '30 minutes' OR (status IN ('error','pending') AND checked_at<now()-interval '1 minute')) RETURNING origin,slug,people,start_day::text AS departure,end_day::text AS arrival`;
        if (w) {
          let status = "error",
            points: Point[] = [];
          try {
            const query = new URLSearchParams({
              from: w.origin,
              to: codes[w.slug],
              date: w.departure,
              back: w.arrival,
              people: String(w.people),
              round: "1",
            });
            const response = await fares(
              new Request("https://www.travelvia.hu/api/flights?" + query),
            );
            if (response.ok) {
              const f = (await response.json()).fares?.[0];
              if (!f) status = "empty";
              else if (
                f.city === codes[w.slug] &&
                f.start === w.departure &&
                f.end === w.arrival &&
                Number.isFinite(f.unit) &&
                f.unit > 0
              ) {
                status = "ok";
                points = [
                  {
                    at: new Date().toISOString(),
                    price: Math.round(f.unit * w.people),
                  },
                ];
              }
            }
          } catch {}
          await sql`UPDATE travelvia_watches SET status=${status},history=CASE WHEN ${status}='ok' THEN ${JSON.stringify(points)}::jsonb || (history - 29) ELSE history END WHERE id=${id} AND user_id=${uid}`;
        } else message = "Az ár még friss, vagy az utazás már elmúlt.";
      } else return { message: "Érvénytelen összeg vagy művelet." };
    }
    const rows =
      await sql`SELECT id,kind,slug,origin,start_day::text AS "start",end_day::text AS "end",people,hotel,target,history,checked_at AS checked,status FROM travelvia_watches WHERE user_id=${uid} ORDER BY created_at DESC`;
    return { items: rows as Watch[], message };
  } catch {
    return {
      message:
        "Az árfigyelő adatbázisa nem elérhető. Ellenőrizd a 2.5.2-es SQL telepítését.",
    };
  }
}
