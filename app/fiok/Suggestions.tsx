"use client";
import { useState } from "react";
import Comparison from "./Comparison";
import {toggleComparison} from "./comparison";
import {
  rank,
  selectOffers,
  type OfferFilter,
  type OfferSort,
  valid,
  airports,
  styles,
  countries,
  days,
  type Profile,
} from "./ranking";
import { hotelLink } from "../partner";
import { savePreferences, favorite } from "./actions";
import "./suggestions.css";
const money = (n: number) => n.toLocaleString("hu-HU") + " Ft";
import { codes } from "./codes";
function Flight({
  p,
  slug,
  low,
  high,
}: {
  p: Profile;
  slug: string;
  low: number;
  high: number;
}) {
  const [msg, set] = useState(""),
    [fare, show] = useState<{ price: number; link: string } | null>(null);
  if (!codes[slug])
    return <small>Közvetlen városi árkeresés nem érhető el.</small>;
  async function search() {
    set("Keresés…");
    try {
      const params = new URLSearchParams({
        from: p.origin,
        to: codes[slug],
        date: p.start,
        back: p.end,
        people: String(p.people),
        round: "1",
      });
      const res = await fetch("/api/flights?" + params, {
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw Error();
      const f = (await res.json()).fares?.filter((x: {unit: number}) => Number.isFinite(x.unit) && x.unit > 0).sort((a: {unit:number}, b: {unit:number}) => a.unit-b.unit)[0];
      if (!f) return set("Erre az időpontra nincs árunk.");
      show({ price: f.unit * p.people, link: f.link });
      set("");
    } catch {
      set("Az ár most nem elérhető.");
    }
  }
  if (fare)
    return (
      <div>
        Retúrjegy összesen <b>{money(fare.price)}</b>
        <p>
          Jeggyel együtt kb. {money(low + fare.price)} –{" "}
          {money(high + fare.price)}
        </p>
        <strong>
          {low + fare.price > p.budget
            ? "Meghaladja a keretet"
            : high + fare.price > p.budget
              ? "Csak az alsó becslés fér bele"
              : "A becslés belefér"}
        </strong>
        <p>
          <a href={fare.link} target="_blank" rel="noopener sponsored">
            Ár ellenőrzése az Aviasales oldalán ↗
          </a>
        </p>
      </div>
    );
  return (
    <>
      <button disabled={msg === "Keresés…"} type="button" onClick={search}>
        Retúrjegy keresése
      </button>
      <small role="status">{msg}</small>
    </>
  );
}
export default function Suggestions({
  today,
  saved,
  favorites,
}: {
  today: string;
  saved: Profile | null;
  favorites: string[];
}) {
  const offset = (n: number) =>
    new Date(Date.parse(today) + 86400000 * n).toISOString().slice(0, 10);
  const initial: Profile = {
    origin: "DEB",
    start: offset(30),
    end: offset(33),
    people: 2,
    budget: 350000,
    rate: 400,
    style: styles[0],
    countries: [],
  };
  const [selected, setSelected] = useState<string[]>([]);
  const [p, change] = useState<Profile>(valid(saved, today) ? saved : initial);
  const [count, more] = useState(3),
    [msg, set] = useState(
      saved && !valid(saved, today)
        ? "A mentett időszak már nem választható. Új mintadátumokat mutatunk."
        : "",
    ),
    [busy, wait] = useState(false);
  const update = (patch: Partial<Profile>) => {
    setSelected([]);
    change({ ...p, ...patch });
    more(3);
    set("");
  };
  async function persist(clear: boolean) {
    wait(true);
    try {
      if (!(await savePreferences(clear ? null : p))) throw Error();
      if (clear) { change(initial); setSelected([]); }
      set(
        clear
          ? "Mentett beállítások törölve."
          : "Beállítások elmentve a fiókodba.",
      );
    } catch {
      set("Nem sikerült menteni. A javaslatok továbbra is használhatók.");
    } finally {
      wait(false);
    }
  }
  const [filter, setFilter] = useState<OfferFilter>("all");
  const [sort, setSort] = useState<OfferSort>("recommended");
  const ok = valid(p, today),
    all = ok ? rank(p, favorites) : [],
    results = ok ? selectOffers(p, favorites, filter, sort) : [];
  return (
    <section id="ajanlatok" className="tv-picks">
      <small>MY TRAVELVIA　 /　 ÚTI ÖTLETEK</small>
      <h2>Neked ajánljuk</h2>
      <p>
        Állítsd be az utazást. Az ajánlások azonnal frissülnek, a mentés külön
        kérhető.
      </p>
      <fieldset disabled={busy}>
        <legend>Utazási beállítások</legend>
        <div className="tv-fields">
          <label>
            Indulás helye
            <select
              value={p.origin}
              onChange={(e) =>
                update({ origin: e.target.value as Profile["origin"] })
              }
            >
              {Object.entries(airports).map(([id, name]) => (
                <option key={id} value={id}>
                  {name} ({id})
                </option>
              ))}
            </select>
          </label>
          <label>
            Odaút
            <input
              type="date"
              min={today}
              max={offset(364)}
              value={p.start}
              onChange={(e) => update({ start: e.target.value })}
            />
          </label>
          <label>
            Visszaút
            <input
              type="date"
              min={p.start}
              max={offset(365)}
              value={p.end}
              onChange={(e) => update({ end: e.target.value })}
            />
          </label>
          <label>
            Utazók száma
            <select
              value={p.people}
              onChange={(e) => update({ people: +e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Teljes keret (Ft)
            <input
              type="number"
              min={1}
              max={1e9}
              value={p.budget || ""}
              onChange={(e) => update({ budget: +e.target.value })}
            />
          </label>
          <label>
            Tervezési árfolyam (Ft/EUR)
            <input
              type="number"
              min={1}
              max={10000}
              value={p.rate || ""}
              onChange={(e) => update({ rate: +e.target.value })}
            />
          </label>
          <label>
            Utazási stílus
            <select
              value={p.style}
              onChange={(e) => update({ style: e.target.value })}
            >
              {styles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Kedvelt országok
            <select
              value=""
              onChange={(e) => {
                if (e.target.value)
                  update({ countries: [...p.countries, e.target.value] });
              }}
            >
              <option value="">Ország hozzáadása</option>
              {countries
                .filter((c) => !p.countries.includes(c))
                .map((c) => (
                  <option key={c}>{c}</option>
                ))}
            </select>
          </label>
        </div>
        <div className="tv-chips">
          {p.countries.map((c) => (
            <button
              key={c}
              onClick={() =>
                update({ countries: p.countries.filter((x) => x !== c) })
              }
            >
              {c} ×
            </button>
          ))}
        </div>
        <button disabled={!ok} onClick={() => persist(false)}>
          Beállítások mentése
        </button>{" "}
        <button className="tv-clear" onClick={() => persist(true)}>
          Beállítások törlése
        </button>
      </fieldset>
      <p role="status">{msg}</p>
      {!ok ? (
        <p role="alert">
          Adj meg egy éven belüli oda- és későbbi visszautat, pozitív egész
          keretet és árfolyamot.
        </p>
      ) : (
        <>
          <h3>
            {airports[p.origin]} · {days(p)} nap · {p.people} fő
          </h3>
          <p>
            Előre kerülnek a helyi keretbe beleférő úti célok, majd a kedvelt
            országok, a stílus, a kedvencek és a szezon számítanak. A becslés
            megosztott szállást, étkezést és helyi közlekedést tartalmaz. Az
            árfolyam kézzel állítható. A jegyárak tájékoztató jellegűek.
          </p>
          <div className="tv-offer-summary">
            <div><small>Teljes keret</small><strong>{money(p.budget)}</strong></div>
            <div><small>Helyi becslés teljesen belefér</small><strong>{all.filter(x => x.high <= p.budget).length} úti cél</strong></div>
            <div><small>Alsó helyi becslés belefér</small><strong>{all.filter(x => x.low <= p.budget).length} úti cél</strong></div>
          </div>
          <div className="tv-fields tv-offer-controls">
            <label>Keret szerinti szűrés<select value={filter} onChange={e => {setFilter(e.target.value as OfferFilter); more(3);}}>
              <option value="all">Minden úti cél</option><option value="possible">Alsó helyi becslés belefér</option><option value="within">Teljes helyi becslés belefér</option>
            </select></label>
            <label>Rendezés<select value={sort} onChange={e => {setSort(e.target.value as OfferSort); more(3);}}>
              <option value="recommended">Személyre szabott</option><option value="cheap">Legalacsonyabb helyi költség</option><option value="headroom">Legtöbb tartalék a jegyre</option>
            </select></label>
          </div>
          <p role="status">{results.length} úti cél · A szűrés a repülőjegy nélküli becslésre vonatkozik.</p>
          {!results.length && <p>Nincs megfelelő úti cél. Módosítsd a keretet vagy a szűrést.</p>}
          {selected.length > 0 && <Comparison key={JSON.stringify([p,selected])} p={p} rows={selected.flatMap(slug=>all.filter(x=>x.d.slug===slug))} remove={slug=>setSelected(old=>old.filter(x=>x!==slug))} clear={()=>setSelected([])}/>}
          <p>Válassz legfeljebb három úti célt az összehasonlításhoz ({selected.length}/3).</p>
          <div className="tv-cards">
            {results.slice(0, count).map(({ d, low, high, reasons }) => (
              <article key={d.slug}>
                <img
                  src={"/photos/" + d.photo + ".webp"}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <small>{d.country}</small>
                  <h3>
                    <a href={"/uticelok/" + d.slug}>{d.name} →</a>
                  </h3>
                  <p>{reasons.join(" · ") || "További ötlet"}</p>
                  <span className="tv-budget-tag">{high <= p.budget ? "Helyi keretben" : low <= p.budget ? "Feltételesen belefér" : "Keret felett"}</span>
                  <small>Helyi költség összesen, jegy nélkül</small>
                  <b>
                    {money(low)} – {money(high)}
                  </b>
                  <p>
                    {low > p.budget
                      ? "Már a helyi költség is meghaladja a keretet."
                      : high > p.budget
                        ? "A felső becslés túllépi a keretet."
                        : "Jegyre maradhat legalább " +
                          money(p.budget - high) +
                          "."}
                  </p>
                  <button type="button" aria-pressed={selected.includes(d.slug)} disabled={selected.length>=3&&!selected.includes(d.slug)} onClick={()=>setSelected(old=>toggleComparison(old,d.slug))}>{selected.includes(d.slug)?"✓ Kijelölve – eltávolítás":"+ Összehasonlítás"}</button>
                  {selected.includes(d.slug)&&<a href="#osszehasonlitas">Összehasonlítás megnyitása ↑</a>}
                  <Flight
                    key={JSON.stringify(p)}
                    p={p}
                    slug={d.slug}
                    low={low}
                    high={high}
                  />
                  <a
                    href={hotelLink(d.name, p.people, p.start, p.end)}
                    target="_blank"
                    rel="noopener sponsored"
                  >
                    Szállások keresése ↗
                  </a>
                  <a
                    href="#arfigyelo"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("travel-choice", {
                          detail: { ...p, slug: d.slug },
                        }),
                      )
                    }
                  >
                    Árfigyelő beállítása ↓
                  </a>
                  <form action={favorite}>
                    <input type="hidden" name="slug" value={d.slug} />
                    <button disabled={favorites.includes(d.slug)}>
                      {favorites.includes(d.slug)
                        ? "✓ Kedvenc"
                        : "♡ Mentés a kedvencekhez"}
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
          {count < results.length && (
            <button onClick={() => more(count + 3)}>További úti célok</button>
          )}
        </>
      )}
    </section>
  );
}
