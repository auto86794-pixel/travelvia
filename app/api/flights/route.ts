import { neon } from "@neondatabase/serverless";
type Fare = {
  transfers?: number;
  return_transfers?: number;
  origin: string;
  destination: string;
  departure_at: string;
  return_at?: string;
  price: number;
  currency?: string;
};
const iata = /^[A-Z]{3}$/;
function reply(message: string, status: number) {
  return Response.json({ message }, { status });
}
const dm = (date: string) => date.slice(8, 10) + date.slice(5, 7);
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const origin = query.get("from") || "",
    destination = query.get("to") || "",
    people = Number(query.get("people"));
  const round = query.get("round") === "1";
  const date = query.get("date") || "",
    back = query.get("back") || "";
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Budapest",
  });
  function valid(d: string) {
    return (
      !d ||
      (/^\d{4}-\d\d-\d\d$/.test(d) &&
        d >= today &&
        Number.isFinite(Date.parse(d)) &&
        new Date(d).toISOString().startsWith(d) &&
        Date.parse(d) - Date.parse(today) < 366 * 86400000)
    );
  }
  if (
    !["DEB", "BUD", "VIE"].includes(origin) ||
    (destination && !iata.test(destination)) ||
    !Number.isInteger(people) ||
    people < 1 ||
    people > 6 ||
    !valid(date) ||
    !valid(back) ||
    (back && (!round || back < date))
  )
    return reply(
      "Ellenőrizd a dátumokat, az útvonalat és a létszámot. Legfeljebb egy évre kereshetsz előre.",
      400,
    );
  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim();
  if (!token)
    return reply("Az Aviasales adatkapcsolat beállítása folyamatban van.", 503);
  const params = new URLSearchParams({
    origin,
    currency: "huf",
    one_way: String(!round),
    limit: "250",
    sorting: destination ? "price" : "route",
    unique: String(!destination && !date && !back),
  });
  if (destination) params.set("destination", destination);
  if (date) params.set("departure_at", date);
  if (back) params.set("return_at", back);
  if (query.get("direct") === "1") params.set("direct", "true");
  const connection = process.env.TRAVELVIA_DATABASE_URL;
  const key = params.toString();
  if (connection) {
    try {
      const stats = neon(connection, {fetchOptions:{signal:AbortSignal.timeout(1500)}});
      await stats`INSERT INTO travelvia_search_stats(day,requests) VALUES ((now() AT TIME ZONE 'UTC')::date,1) ON CONFLICT(day) DO UPDATE SET requests=travelvia_search_stats.requests+1`;
    } catch { /* Statistics must not prevent flight searches. */ }
  }
  function result(
    items: { city: string; start: string; end: string; unit: number }[],
    cache: string,
  ) {
    const fares = items
      .filter((f) => valid(f.start) && valid(f.end))
      .map((f) => {
        const route = origin + dm(f.start) + f.city + dm(f.end) + people;
        return {
          ...f,
          link: "https://www.aviasales.com/search/" + route + "?marker=831316",
        };
      });
    return Response.json(
      { fares, cache },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  const timed = () => ({ fetchOptions: { signal: AbortSignal.timeout(3000) } });
  if (connection)
    try {
      const db = neon(connection, timed());
      const [record] =
        await db`select fares from travelvia_cache where query_key=${key} and saved_at>now()-interval '30 minutes'`;
      if (record) return result(record.fares, "hit");
    } catch {
      console.warn("TravelVia cache read failed");
    }
  try {
    const res = await fetch(
      "https://api.travelpayouts.com/aviasales/v3/prices_for_dates?" + params,
      {
        headers: { "X-Access-Token": token },
        redirect: "error",
        signal: AbortSignal.timeout(8500),
        cache: "no-store",
      },
    );
    if ([401, 403].includes(res.status))
      return reply("Az Aviasales hozzáférés ellenőrzése szükséges.", 502);
    if (res.status === 429)
      return reply("Túl sok lekérés érkezett. Próbáld újra később.", 503);
    if (!res.ok) throw Error();
    const payload = await res.json();
    if (!payload.success || !Array.isArray(payload.data)) throw Error();
    const fares = [];
    for (const f of payload.data as Fare[]) {
      const start = f.departure_at?.slice(0, 10),
        end = f.return_at?.slice(0, 10) || "";
      if (
        !start ||
        !valid(start) ||
        !valid(end) ||
        round !== Boolean(end) ||
        (end && end < start) ||
        f.origin !== origin ||
        !iata.test(f.destination) ||
        (destination && destination !== f.destination) ||
        (date && start !== date) ||
        (back && back !== end) ||
        !Number.isFinite(f.price) ||
        f.price <= 0
      )
        continue;
      if (String(f.currency || payload.currency || "").toLowerCase() !== "huf")
        return reply(
          "A forintár most nem ellenőrizhető. Nézd meg az árat a külső keresőben.",
          502,
        );
      const count = (x?: number) =>
        typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : null;
      fares.push({
        city: f.destination,
        start,
        end,
        unit: f.price,
        out: count(f.transfers),
        inbound: end ? count(f.return_transfers) : 0,
      });
    }
    fares.sort((a, b) => a.unit - b.unit);
    if (connection)
      try {
        const db = neon(connection, timed());
        await db.transaction([
          db`delete from travelvia_cache where saved_at<now()-interval '30 minutes'`,
          db`insert into travelvia_cache(query_key,fares) values(${key},${JSON.stringify(fares)}::jsonb) on conflict(query_key) do update set fares=excluded.fares,saved_at=now()`,
        ]);
        return result(fares, "saved");
      } catch {
        console.warn("TravelVia cache write failed");
      }
    return result(fares, connection ? "unavailable" : "off");
  } catch {
    return reply("Az árak most nem kérhetők le. Próbáld meg később.", 502);
  }
}
