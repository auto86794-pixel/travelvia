"use client";
import { useEffect, useState } from "react";
export const cities: Record<string, string> = {
  ROM: "Róma",
  MIL: "Milánó",
  ATH: "Athén",
  BCN: "Barcelona",
  MAD: "Madrid",
  LON: "London",
  PAR: "Párizs",
  DXB: "Dubaj",
  LCA: "Lárnaka",
  IST: "Isztambul",
  BER: "Berlin",
  PMI: "Mallorca",
  AGP: "Málaga",
  NAP: "Nápoly",
  HER: "Heraklion",
  CFU: "Korfu",
  BUD: "Budapest",
  DEB: "Debrecen",
  VIE: "Bécs",
  AMS: "Amszterdam",
  LIS: "Lisszabon",
  TLV: "Tel-Aviv",
  HRG: "Hurghada",
};
type Fare = {
  city: string;
  start: string;
  end: string;
  unit: number;
  link: string;
};
const ft = (n: number) => n.toLocaleString("hu-HU") + " Ft";
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
export default function Fares({
  from,
  to,
  date,
  back,
  round,
  people,
  budget,
}: {
  from: string;
  to: string;
  date: string;
  back: string;
  round: boolean;
  people: string;
  budget: string;
}) {
  const dest =
    Object.keys(cities).find((k) => norm(cities[k]) === norm(to)) || norm(to);
  const [rows, set] = useState<Fare[]>([]);
  const [msg, status] = useState("Korábbi árak keresése…");
  const [ascending, sort] = useState(true);
  useEffect(() => {
    if (dest && !/^[A-Z]{3}$/.test(dest)) {
      status(
        "Válassz várost a listából vagy írj be hárombetűs IATA-kódot. Országnévre a külső keresőben kereshetsz.",
      );
      return;
    }
    const controller = new AbortController();
    fetch(
      "/api/flights?" +
        new URLSearchParams({
          from,
          to: dest,
          date,
          back,
          people,
          round: round ? "1" : "0",
        }),
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((data) => {
        if (controller.signal.aborted) return;
        set(data.fares || []);
        status(
          data.message ||
            (data.fares?.length
              ? ""
              : "Nincs megfelelő korábbi ár. Ettől még lehet elérhető járat."),
        );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          status("A kapcsolat megszakadt. Indíts új keresést.");
      });
    return () => controller.abort();
  }, [from, dest, date, back, people, round]);
  const matches = rows.filter((r) => r.unit * Number(people) <= Number(budget));
  return (
    <section aria-live="polite">
      <h3>Korábban talált jegyárak · {round ? "oda-vissza" : "egy irányba"}</h3>
      <p>
        {msg ||
          (matches.length
            ? matches.length + " találat a kereten belül."
            : "A talált jegyárak meghaladják a keretet.")}
      </p>
      {matches.length > 0 && (
        <>
          <p>
            Az Aviasales korábbi kereséseiből. A teljes összeg becslés, a helyek
            száma, az ár és a poggyászdíj foglaláskor változhat.
            Partnerlinkjeink után jutalékot kaphatunk.
          </p>
          <button className="cta" onClick={() => sort(!ascending)}>
            {ascending ? "Olcsóbbak elöl ↑" : "Drágábbak elöl ↓"}
          </button>
          {(ascending ? matches : matches.slice().reverse())
            .slice(0, 12)
            .map((r, i) => (
              <article className="fare" key={i}>
                <div>
                  <strong>
                    {from} → {cities[r.city] || r.city}
                  </strong>
                  <br />
                  {r.start}
                  {r.end && " – " + r.end}
                </div>
                <div>
                  {ft(r.unit)} / fő
                  <br />
                  <strong>≈ {ft(r.unit * Number(people))} összesen</strong>
                </div>
                <a href={r.link} target="_blank" rel="sponsored noreferrer">
                  Ár ellenőrzése ↗
                </a>
              </article>
            ))}
          {matches.length > 12 && <p>Az első 12 találatot mutatjuk.</p>}
        </>
      )}
    </section>
  );
}
