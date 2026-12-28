import { neon } from "@neondatabase/serverless";
import { timingSafeEqual } from "node:crypto";
import { boards } from "../../stays";
import cities from "../../cities.json";
const send = (obj: unknown, status = 200) =>
  Response.json(obj, { status, headers: { "Cache-Control": "no-store" } });
function access(req: Request) {
  const key = process.env.TRAVELVIA_ADMIN_KEY;
  if (!key || key.length < 20) return false;
  const a = Buffer.from(req.headers.get("authorization") || ""),
    b = Buffer.from("Bearer " + key);
  return a.length === b.length && timingSafeEqual(a, b);
}
const db = () =>
  neon(process.env.TRAVELVIA_DATABASE_URL!, {
    fetchOptions: { signal: AbortSignal.timeout(6000) },
  });
export async function GET(req: Request) {
  const admin = new URL(req.url).searchParams.has("admin");
  if (admin && !access(req))
    return send(
      { error: "Ellenőrizd az admin kulcsot és a Vercel beállítását." },
      401,
    );
  try {
    const sql = db();
    const stays = admin
      ? await sql`select id,city,name,arrival::text,departure::text,guests,stars,board,price,url,published from travelvia_stays order by created_at desc limit 500`
      : await sql`select id,city,name,arrival::text,departure::text,guests,stars,board,price,url,published from travelvia_stays where published and arrival >= (now() at time zone 'Europe/Budapest')::date order by price limit 1000`;
    return send({ stays });
  } catch {
    return send({ error: "A szálláslista átmenetileg nem elérhető." }, 503);
  }
}
export async function POST(req: Request) {
  if (!access(req)) return send({ error: "Érvénytelen admin kulcs." }, 401);
  try {
    const body = await req.json();
    const sql = db();
    if (body.id && typeof body.published === "boolean") {
      const rows =
        await sql`update travelvia_stays set published=${body.published} where id=${body.id} returning id`;
      return rows.length
        ? send({ ok: true })
        : send({ error: "Nincs ilyen ajánlat." }, 404);
    }
    const { city, name, guests, arrival, departure, stars, board, price, url } =
      body;
    const date = (x: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(x) &&
      Number.isFinite(Date.parse(x)) &&
      new Date(x).toISOString().startsWith(x);
    if (
      !/^[A-Z]{3}$/.test(city) ||
      !Object.hasOwn(cities, city) ||
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.length > 100 ||
      !date(arrival) ||
      !date(departure) ||
      arrival <
        new Date().toLocaleDateString("sv-SE", {
          timeZone: "Europe/Budapest",
        }) ||
      departure <= arrival ||
      ![guests, price, stars].every(Number.isSafeInteger) ||
      guests < 1 ||
      guests > 6 ||
      price < 1 ||
      price > 100000000 ||
      stars < 1 ||
      stars > 5 ||
      !boards.includes(board) ||
      typeof url !== "string" ||
      url.length > 2048 ||
      !URL.canParse(url) ||
      new URL(url).protocol !== "https:"
    )
      return send(
        {
          error:
            "Ellenőrizd a városkódot, az adatokat, a dátumokat és a HTTPS hivatkozást.",
        },
        400,
      );
    await sql`insert into travelvia_stays(city,name,arrival,departure,guests,stars,board,price,url) values(${city},${name.trim()},${arrival},${departure},${guests},${stars},${board},${price},${url})`;
    return send({ ok: true });
  } catch {
    return send({ error: "A mentés sikertelen." }, 503);
  }
}
