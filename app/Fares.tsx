"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Plane, CalendarDays, ChevronDown } from "lucide-react";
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
}: {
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
  const matches = state.rows
    .filter(
      (r) =>
        r.unit * people <= budget &&
        (stops === "all" ||
          (stops === "direct"
            ? r.out === 0 && r.inbound === 0
            : (r.out || 0) + (r.inbound || 0) > 0)),
    )
    .sort((a, b) =>
      sort === "date"
        ? a.start.localeCompare(b.start)
        : (a.unit - b.unit) * (sort === "asc" ? 1 : -1),
    );
  return (
    <section className="wrap results" aria-live="polite">
      <div className="row">
        <h2>{state.done ? matches.length + " találat" : "Árak keresése…"}</h2>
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
      {state.errors.map((error) => (
        <p key={error} role="alert">
          {error}
        </p>
      ))}
      {state.done && !matches.length && (
        <p>
          {state.rows.length
            ? "Emeld meg a keretet vagy módosítsd a szűrőket."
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
                    <strong>≈ {ft(r.unit * people)}</strong>
                    <small>
                      {people} fő · {ft(r.unit)} / fő
                    </small>
                  </div>
                  <ArrowUpRight />
                </a>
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
