"use client";
import { useState, useRef, useEffect } from "react";
import {
  PlaneTakeoff,
  PlaneLanding,
  CalendarDays,
  Users,
  Wallet,
  Search,
  MapPin,
  MoveRight,
  ArrowUpRight,
  Compass,
  UserRound,
  Plane,
  Hotel,
  Route,
  Crown,
  Menu,
  X,
} from "lucide-react";
import {DestinationGrid,SiteFooter} from "./Editorial";
import {hotelLink} from "./partner";
import Fares, { cities, origins, photos, norm, type Trip } from "./Fares";
const featured = ["ROM", "ATH", "BCN", "IST", "PAR", "LON"];
const popular = [
  ...featured,
  "SOF",
  "KRK",
  "BLQ",
  "JTR",
  "VCE",
  "MIL",
  "BER",
  "DXB",
  "PMI",
  "AGP",
  "LCA",
  "HRG",
  "NAP",
  "CFU",
  "AMS",
  "LIS",
  "TFS",
  "MAD",
  "DUB",
  "CPH",
  "WAW",
  "PRG",
  "BRU",
  "BUD",
  "VIE",
  "DEB",
];
const codes = [...new Set([...popular, ...Object.keys(cities)])];
const labels = [
  "Olaszország",
  "Görögország",
  "Spanyolország",
  "Törökország",
  "Franciaország",
  "Egyesült Királyság",
];
const modes = ["Repülőjegy", "Szállás", "Útiterv"];
export default function Home() {
  const [mode, M] = useState(0),
    [from, F] = useState("ALL"),
    [to, T] = useState(""),
    [date, D] = useState(""),
    [back, E] = useState(""),
    [round, R] = useState(true),
    [direct, A] = useState(false),
    [people, P] = useState(2),
    [budget, B] = useState("150000"),
    [error, err] = useState(""),
    [trip, S] = useState<Trip | null>(null),
    [open, O] = useState(false),
    [seq, Q] = useState(0);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const origin = q.get("from"), target = q.get("to");
    if (origin && origins.includes(origin)) F(origin);
    if (target && target.length <= 100) T(target);
  }, []);
  const dest = useRef<HTMLInputElement>(null);
  function reset() {
    S(null);
    err("");
  }
  const options = to.trim()
    ? codes
        .filter(
          (k) => norm(cities[k]).startsWith(norm(to)) || k.startsWith(norm(to)),
        )
        .slice(0, 20)
    : popular;
  const chosen = to.trim()
    ? codes.find((k) => norm(cities[k]) === norm(to)) || norm(to)
    : "";
  const flexible = mode !== 1;
  const ret = mode === 1 || round;
  const start = from === "ALL" ? "Debrecen, Budapest, Bécs" : cities[from];
  const other =
    mode === 1
      ? hotelLink(to, people, date, back)
      : "https://www.google.com/travel/flights?" +
        new URLSearchParams({
          q:
            "Flights from " +
            start +
            " to " +
            (to || "anywhere") +
            " " +
            date +
            (ret && back ? " return " + back : ""),
        });
  return (
    <>
      <header>
        <div className="wrap top">
          <a className="brand" href="/">
            <span>
              <Plane />
            </span>
            Travel<b>Via</b>
          </a>
          <nav className={open ? "show" : ""} onClick={() => O(false)}>
            <a href="#kereso">Kereső</a>
            <a href="/uticelok">Úti célok</a><a href="/orszagok">Országok</a>
            <a href="/magazin">Magazin</a><a href="/utazastervezo">Utazástervező</a><a href="/ai-asszisztens">AI asszisztens</a><a href="/szolgaltatasok">Szolgáltatások</a>
            <a href="#premium">
              <Crown size={16} /> Premium
            </a>
          </nav>
          <a className="tv-profile-link" href="/fiok"><UserRound size={19} /> My TravelVia</a>
          <button
            className="menu"
            aria-label="Menü"
            aria-expanded={open}
            onClick={() => O(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <div className="hero">
          <div className="wrap intro">
            <div className="kicker">
              TRAVELVIA &nbsp; / &nbsp; UTAZÁSTERVEZŐ
            </div>
            <h1>
              A világ közelebb van,
              <br />
              <em>mint gondolnád.</em>
            </h1>
            <p>Utazz okosabban. Élj át többet.</p>
            <span className="caption">
              <MapPin size={16} />
              Szantorini, Görögország
            </span>
          </div>
        </div>
        <section className="wrap panel" id="kereso">
          <div className="tabs">
            {[Plane, Hotel, Route].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={mode === i}
                onClick={() => {
                  if(i===2){window.location.href="/utazastervezo";return;}
                  M(i);
                  reset();
                }}
              >
                <Icon />
                {modes[i]}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reset();
              if (mode === 0 && chosen && !/^[A-Z]{3}$/.test(chosen)) {
                err(
                  "Válassz várost a listából vagy írj be egy hárombetűs IATA-kódot.",
                );
                return;
              }
              if (mode === 0 && chosen === from) {
                err("Válassz eltérő indulási helyet és úti célt.");
                return;
              }
              if (mode === 1 && (!to.trim() || (date && back && date >= back))) {
                err("Adj meg egy úti célt, és válassz legalább egy éjszakát.");
                return;
              }
              S({
                from,
                to: chosen,
                date,
                back: ret ? back : "",
                round: ret,
                direct,
              });
              Q(seq + 1);
            }}
          >
            <div className="fields">
              {flexible && (
                <label>
                  <span>
                    <PlaneTakeoff />
                    Indulás
                  </span>
                  <select
                    value={from}
                    onChange={(e) => {
                      F(e.target.value);
                      reset();
                    }}
                  >
                    <option value="ALL">Mindhárom reptér</option>
                    {origins.map((k) => (
                      <option key={k} value={k}>
                        {cities[k]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                <span>
                  <PlaneLanding />
                  Úti cél
                </span>
                <input
                  ref={dest}
                  list="cities"
                  placeholder="Bárhová"
                  value={to}
                  onChange={(e) => {
                    T(e.target.value);
                    reset();
                  }}
                />
                <datalist id="cities">
                  {options.map((k) => (
                    <option key={k} value={cities[k]}>
                      {k}
                    </option>
                  ))}
                </datalist>
              </label>
              <label>
                <span>
                  <CalendarDays />
                  {flexible ? "Indulás dátuma" : "Érkezés"}
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    D(e.target.value);
                    reset();
                  }}
                />
              </label>
              {ret && (
                <label>
                  <span>
                    <CalendarDays />
                    {flexible ? "Visszaút" : "Távozás"}
                  </span>
                  <input
                    type="date"
                    min={date}
                    value={back}
                    onChange={(e) => {
                      E(e.target.value);
                      reset();
                    }}
                  />
                </label>
              )}
              <label>
                <span>
                  <Users />
                  Felnőttek
                </span>
                <select value={people} onChange={(e) => P(+e.target.value)}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} fő
                    </option>
                  ))}
                </select>
              </label>
              {flexible && (
                <label>
                  <span>
                    <Wallet />
                    Keret összesen (Ft)
                  </span>
                  <input
                    required
                    type="number"
                    min={1}
                    value={budget}
                    onChange={(e) => B(e.target.value)}
                  />
                </label>
              )}
            </div>
            <div className="bottom">
              <div className="opts">
                {flexible && (
                  <select
                    aria-label="Utazás típusa"
                    value={round ? "both" : "one"}
                    onChange={(e) => {
                      R(e.target.value === "both");
                      reset();
                    }}
                  >
                    <option value="both">Oda-vissza</option>
                    <option value="one">Egyirányú</option>
                  </select>
                )}
                {mode === 0 && (
                  <label>
                    <input
                      type="checkbox"
                      checked={direct}
                      onChange={(e) => {
                        A(e.target.checked);
                        reset();
                      }}
                    />
                    Csak közvetlen járatok
                  </label>
                )}
              </div>
              <button className="go">
                <Search size={19} />
                {
                  ["Járatok keresése", "Szállás keresése", "Útiterv készítése"][
                    mode
                  ]
                }
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
          </form>
        </section>
        {trip && mode === 0 && (
          <Fares
            key={seq}
            trip={trip}
            people={people}
            budget={Number(budget)}
          />
        )}
        {trip && (
          <div className="wrap fallback">
            {mode === 2 && (
              <>
                <h2>
                  {start} → {to || "Bárhová"}
                </h2>
                <p>
                  {date || "Rugalmas időpont"}{" "}
                  {round && back ? " – " + back : ""} · {people} fő ·{" "}
                  {Number(budget).toLocaleString("hu-HU")} Ft keret
                </p>
              </>
            )}
            <a href={other} rel={mode === 1 ? "sponsored noopener noreferrer" : "noopener noreferrer"} target="_blank">
              {mode === 1
                ? "Szállások a Booking.com oldalán"
                : "Keresés a Google Flights oldalán"}{" "}
              <ArrowUpRight size={17} />
            </a>
            <small>
              Ellenőrizd a dátumokat, a létszámot és az árat a külső keresőben.
            </small>
          </div>
        )}
        <section className="wrap inspire" id="celok">
          <div className="kicker">INSPIRÁCIÓ</div>
          <h2>Merre indulnál?</h2>
          <div className="grid">
            {featured.map((c, i) => (
              <button
                key={c}
                className="destination"
                style={{
                  backgroundImage:
                    "linear-gradient(0deg,#032a32dc,transparent 70%),url(/photos/" +
                    photos[c] +
                    ".webp)",
                }}
                onClick={() => {
                  T(cities[c]);
                  reset();
                  M(0);
                  document.getElementById("kereso")?.scrollIntoView();
                  dest.current?.focus({ preventScroll: true });
                }}
              >
                <span>
                  <small>{labels[i]}</small>
                  {cities[c]}
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
        </section>
        <section className="wrap editorial"><div className="kicker">UTAZÁSI MAGAZIN</div><h2>Útikalauzok és inspiráció</h2><DestinationGrid/><a className="editorial-cta" href="/magazin">Utazási magazin →</a></section>
        <section className="wrap premium" id="premium">
          <div className="kicker">HAMAROSAN</div>
          <h2>TravelVia Premium</h2>Árfigyelés és személyre szabott útitervek.
          Fejlesztés alatt.
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
