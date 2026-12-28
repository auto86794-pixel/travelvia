"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Plane, CalendarDays, ChevronDown } from "lucide-react";
import { pair, hotelLink, type Stay } from "./stays";
import data from "./cities.json";
export const cities: Record<string, string> = data;
export const photos: Record<string, string> = {
  ATH: "athens",
  ROM: "rome",
  FCO: "rome",
  BCN: "barcelona",
  IST: "istanbul",
  SAW: "istanbul",
  LON: "london",
  PAR: "paris",
  VCE: "italy",
  DXB: "dubai",
  JTR: "santorini",
};
export const origins = ["DEB", "BUD", "VIE"];
export const norm = (x: string) =>
  x
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
export const ft = (n: number) => n.toLocaleString("hu-HU") + " Ft";
export type Trip = {
  from: string;
  to: string;
  date: string;
  back: string;
  round: boolean;
  direct: boolean;
};
type Fare = {
  from: string;
  city: string;
  start: string;
  end: string;
  unit: number;
  out: number | null;
  inbound: number | null;
  link: string;
};
const format = (s: string) =>
  new Date(s).toLocaleDateString("hu-HU", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export default function Fares({
  trip,
  people,
  budget,
  home = false,
  plan,
}: {
  home?: boolean;
  plan?: {
    night: number;
    extra: number;
    stars: number;
    board: string;
    stays: Stay[];
    loaded: boolean;
  };
  trip: Trip;
  people: number;
  budget: number;
}) {
  const [state, set] = useState<{
    rows: Fare[];
    errors: string[];
    done: boolean;
  }>({ rows: [], errors: [], done: false });
  const [sort, order] = useState("asc"),
    [limit, more] = useState(12),
    [stops, filter] = useState(trip.direct ? "direct" : "all");
  useEffect(() => {
    const controller = new AbortController();
    const { to, date, back, round, from, direct } = trip;
    const codes = from === "ALL" ? origins : [from];
    Promise.all(
      codes
        .filter((c) => c !== to)
        .map(async (code) => {
          try {
            const query = new URLSearchParams({
              from: code,
              to,
              date,
              back,
              people: "1",
              round: round ? "1" : "0",
              direct: direct ? "1" : "0",
            });
            const response = await fetch("/api/flights?" + query, {
              signal: controller.signal,
            });
            const obj = await response.json();
            if (!response.ok || !Array.isArray(obj.fares))
              return {
                error:
                  cities[code] + " – " + (obj.message || "Sikertelen lekérés."),
                rows: [],
              };
            return {
              rows: obj.fares.map((r: Fare) => ({
                ...r,
                from: code,
              })) as Fare[],
            };
          } catch {
            return { error: cities[code] + " – Kapcsolati hiba.", rows: [] };
          }
        }),
    ).then((parts) => {
      if (!controller.signal.aborted)
        set({
          rows: parts.flatMap((p) => p.rows),
          errors: parts.flatMap((p) => (p.error ? [p.error] : [])),
          done: true,
        });
    });
    return () => controller.abort();
  }, [trip]);
  const all = state.rows
    .map((r) => {
      const nights = r.end
        ? (Date.parse(r.end) - Date.parse(r.start)) / 86400000
        : 0;
      const stay =
        plan &&
        pair(
          plan.stays,
          r.city,
          r.start,
          r.end,
          people,
          plan.stars,
          plan.board,
        );
      const estimate =
        plan && !stay && !plan.board && !plan.stars && plan.night > 0
          ? plan.night * nights
          : 0;
      const hotel = stay?.price || estimate;
      const total = r.unit * people + hotel + (plan?.extra || 0);
      return { ...r, nights, stay, hotel, total };
    })
    .filter(
      (r) =>
        r.total <= budget &&
        (!plan ||
          (r.nights > 0 &&
            plan.loaded &&
            ((!plan.board && !plan.stars) || !!r.stay))) &&
        (!home || r.nights > 0) &&
        (stops === "all" ||
          (stops === "direct"
            ? r.out === 0 && r.inbound === 0
            : (r.out || 0) + (r.inbound || 0) > 0)),
    )
    .sort((a, b) =>
      sort === "date"
        ? a.start.localeCompare(b.start)
        : (a.total - b.total) * (sort === "asc" ? 1 : -1),
    );
  const matches = home
    ? origins
        .map((o) => all.find((r) => r.from === o))
        .filter((r): r is (typeof all)[number] => !!r)
        .sort((a, b) => a.total - b.total)
    : all;
  if (home && !matches.length) return null;
  return (
    <section className="wrap results" aria-live="polite">
      {home ? (
        <>
          <div className="kicker">KIEMELT REPÜLŐJEGYEK</div>
          <h2>Kedvező utak két főre</h2>
        </>
      ) : (
        <div className="row">
          <h2>
            {state.done && (!plan || plan.loaded)
              ? matches.length + " találat"
              : "Árak keresése…"}
          </h2>
          <div className="controls">
            {!trip.direct && (
              <select
                aria-label="Átszállás"
                value={stops}
                onChange={(e) => {
                  filter(e.target.value);
                  more(12);
                }}
              >
                <option value="all">Minden járat</option>
                <option value="direct">Közvetlen</option>
                <option value="stops">Átszállással</option>
              </select>
            )}
            <select
              aria-label="Rendezés"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="asc">Legolcsóbb elöl</option>
              <option value="desc">Legdrágább elöl</option>
              <option value="date">Legkorábbi indulás</option>
            </select>
          </div>
        </div>
      )}
      {!home &&
        state.errors.map((error) => (
          <p key={error} role="alert">
            {error}
          </p>
        ))}
      {state.done && (!plan || plan.loaded) && !matches.length && (
        <p>
          {state.rows.length
            ? "Nincs egyezés. Emeld meg a keretet vagy módosítsd a szűrőket. Ellátási vagy csillagszűrővel csak rögzített szállások jelennek meg."
            : "A korábbi keresések között nincs megjeleníthető ár. Próbálj rugalmas dátumot vagy másik indulási helyet."}
        </p>
      )}
      {matches.length > 0 && (
        <p>
          Az Aviasales korábbi jegyárai alapján, {people} főre. A végleges ár, a
          poggyász és a szabad helyek a partnernél ellenőrizhetők.
          Partnerlinkjeink után jutalékot kaphatunk.
        </p>
      )}
      <div className="grid">
        {matches.slice(0, limit).map((r, i) => {
          const n = r.end
            ? (Date.parse(r.end) - Date.parse(r.start)) / 86400000
            : 0;
          const link = new URL(r.link);
          link.pathname = link.pathname.replace(/1$/, String(people));
          const stop = (x: number | null) =>
            x === 0 ? "közvetlen" : x == null ? "nincs adat" : x + " átszállás";
          const hotelURL =
            r.stay?.url ||
            hotelLink(cities[r.city] || r.city, r.start, r.end, people);
          return (
            <article key={r.link + i}>
              <div
                className="photo"
                style={{
                  backgroundImage:
                    "url(/photos/" + (photos[r.city] || "wing") + ".webp)",
                }}
              >
                <span>
                  {r.end ? n + 1 + " nap · " + n + " éj" : "Egyirányú"}
                </span>
              </div>
              <div className="details">
                <small>{cities[r.from]} →</small>
                <h3>{cities[r.city] || r.city}</h3>
                <p>
                  <CalendarDays />
                  {r.start.slice(0, 4)}. {format(r.start)}
                  {r.end
                    ? " – " +
                      (r.start.slice(0, 4) !== r.end.slice(0, 4)
                        ? r.end.slice(0, 4) + ". "
                        : "") +
                      format(r.end)
                    : ""}
                </p>
                <p>
                  <Plane />
                  {r.end
                    ? "Oda: " + stop(r.out) + " · Vissza: " + stop(r.inbound)
                    : "Oda: " + stop(r.out)}
                </p>
                {plan && (
                  <div className="costs">
                    <p>
                      Repülőjegy · {people} fő <b>{ft(r.unit * people)}</b>
                    </p>
                    {r.stay && (
                      <small>
                        {r.stay.name} · {r.stay.stars} ★ · {r.stay.board}
                      </small>
                    )}
                    <p>
                      {r.stay
                        ? "Rögzített szállás"
                        : r.hotel
                          ? "Saját becslés · " + n + " éj"
                          : "Szállás"}
                      <b>{r.hotel ? ft(r.hotel) : "Nincs megadva"}</b>
                    </p>
                    <p>
                      Egyéb költség <b>{ft(plan.extra)}</b>
                    </p>
                    <p className="sum">
                      {r.hotel ? "Becsült összeg" : "Szállás nélkül"}{" "}
                      <strong>{ft(r.total)}</strong>
                    </p>
                    <small>
                      {r.hotel ? "Becsült maradvány" : "Szállásra marad"} ·{" "}
                      {ft(budget - r.total)}
                      {!r.hotel
                        ? " (" +
                          ft(Math.floor((budget - r.total) / n)) +
                          " / éj)"
                        : ""}
                    </small>
                  </div>
                )}
                <a
                  target="_blank"
                  rel="sponsored noreferrer"
                  href={link.href}
                  aria-label={
                    "Ár ellenőrzése – " +
                    cities[r.from] +
                    " – " +
                    (cities[r.city] || r.city)
                  }
                >
                  <div>
                    <strong>
                      {plan ? "Repülőjegy" : "≈ " + ft(r.unit * people)}
                    </strong>
                    <small>
                      {people} fő · {ft(r.unit)} / fő
                    </small>
                  </div>
                  <ArrowUpRight />
                </a>
                {r.end && n > 0 && (
                  <a href={hotelURL} target="_blank" rel="noreferrer sponsored">
                    {r.stay ? "Szállás ellenőrzése" : "Szállás keresése"}
                    <ArrowUpRight />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {matches.length > limit && (
        <button className="more" onClick={() => more(limit + 12)}>
          További találatok <ChevronDown />
        </button>
      )}
    </section>
  );
}
