"use client";
import { useState, useRef } from "react";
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
  Plane,
  Hotel,
  Route,
  Crown,
  Menu,
  X,
} from "lucide-react";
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
import { boards, type Stay } from "./stays";
import { useEffect } from "react";
const homeTrip: Trip = {
  from: "ALL",
  date: "",
  back: "",
  to: "",
  direct: false,
  round: true,
};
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
  const [night, N] = useState(""),
    [extra, Xtra] = useState(""),
    [stars, Stars] = useState(0),
    [board, Board] = useState(""),
    [stays, Stays] = useState<Stay[]>([]),
    [loaded, Loaded] = useState(false),
    [issue, Issue] = useState(false);
  useEffect(() => {
    fetch("/api/stays")
      .then(async (res) => {
        if (!res.ok) throw Error();
        Stays((await res.json()).stays);
      })
      .catch(() => Issue(true))
      .finally(() => Loaded(true));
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
  const ret = mode !== 0 || round;
  const start = from === "ALL" ? "Debrecen, Budapest, Bécs" : cities[from];
  const other =
    mode === 1
      ? "https://www.booking.com/searchresults.hu.html?" +
        new URLSearchParams({
          ss: to,
          group_adults: String(people),
          ...(date && back ? { checkin: date, checkout: back } : {}),
        })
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
            <a href="#celok">Úti célok</a>
            <a href="#premium">
              <Crown size={16} /> Premium
            </a>
          </nav>
          <a className="discover" href="#celok">
            <Compass size={18} /> Felfedezés
          </a>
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
              if (flexible && chosen && !/^[A-Z]{3}$/.test(chosen)) {
                err(
                  "Válassz várost a listából vagy írj be egy hárombetűs IATA-kódot.",
                );
                return;
              }
              if (flexible && chosen === from) {
                err("Válassz eltérő indulási helyet és úti célt.");
                return;
              }
              if (
                mode === 1 &&
                (!to.trim() || !!date !== !!back || (date && date === back))
              ) {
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
            {mode !== 0 && (
              <div className="hotelPrefs">
                {mode === 2 && (
                  <>
                    <label>
                      Szálláskeret / éj összesen (Ft)
                      <input
                        type="number"
                        placeholder="Saját becslés"
                        min={1}
                        max={10000000}
                        value={night}
                        onChange={(e) => N(e.target.value)}
                      />
                    </label>
                    <label>
                      Egyéb költségek összesen (Ft)
                      <input
                        type="number"
                        min={0}
                        placeholder="Pl. poggyász, transzfer"
                        value={extra}
                        onChange={(e) => Xtra(e.target.value)}
                      />
                    </label>
                  </>
                )}
                <label>
                  Szálláskategória
                  <select
                    value={stars}
                    onChange={(e) => Stars(Number(e.target.value))}
                  >
                    <option value="0">Bármely kategória</option>
                    {[1, 2, 3, 4, 5].map((x) => (
                      <option key={x} value={x}>
                        Legalább {x} csillag
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Ellátás
                  <select value={board} onChange={(e) => Board(e.target.value)}>
                    <option value="">Bármilyen ellátás</option>
                    {boards.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </label>
                <p>
                  {mode === 2
                    ? "Oda-vissza repülőjegy és szállás. A saját becslést csak egyező szállásajánlat hiányában használjuk. "
                    : ""}
                  A csillagok és az ellátás a TravelVia rögzített ajánlatait
                  szűrik. A külső keresőben külön állítsd be őket.
                </p>
                {issue && (
                  <p role="alert">A rögzített szállások most nem érhetők el.</p>
                )}
              </div>
            )}
            <div className="bottom">
              <div className="opts">
                {mode === 0 && (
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
                {flexible && (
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
                  [
                    "Járatok keresése",
                    "Szállás keresése",
                    "Utazás kalkulálása",
                  ][mode]
                }
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
          </form>
        </section>
        {!trip && mode === 0 && (
          <Fares home trip={homeTrip} people={2} budget={Infinity} />
        )}
        {trip && flexible && (
          <Fares
            key={seq}
            plan={
              mode === 2
                ? {
                    night: Math.max(0, +night),
                    extra: Math.max(0, +extra),
                    stars,
                    board,
                    stays,
                    loaded,
                  }
                : undefined
            }
            trip={trip}
            people={people}
            budget={Number(budget)}
          />
        )}
        {trip && (
          <div className="wrap fallback">
            {mode === 1 && loaded && (
              <>
                <h2>Szállások · {to}</h2>
                <div className="grid">
                  {stays
                    .filter(
                      (s) =>
                        s.city === chosen &&
                        s.guests === people &&
                        s.stars >= stars &&
                        (!board || s.board === board) &&
                        (!date || s.arrival === date) &&
                        (!back || s.departure === back),
                    )
                    .map((s) => (
                      <article key={s.id} className="details">
                        <h3>{s.name}</h3>
                        <p>
                          {s.stars} ★ · {s.board}
                        </p>
                        <p>
                          {s.arrival} – {s.departure} · {people} fő
                        </p>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer sponsored"
                        >
                          {s.price.toLocaleString("hu-HU")} Ft összesen ↗
                        </a>
                      </article>
                    ))}
                </div>
                <p className="emptyStay">
                  Nincs egyező rögzített szállás. A külső keresőben további
                  lehetőségeket találhatsz.
                </p>
              </>
            )}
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
            <a href={other} rel="noreferrer" target="_blank">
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
        <section className="wrap premium" id="premium">
          <div className="kicker">HAMAROSAN</div>
          <h2>TravelVia Premium</h2>Árfigyelés és személyre szabott útitervek.
          Fejlesztés alatt.
        </section>
      </main>
      <footer>
        © TravelVia · 1.4 · A foglalás a szolgáltató oldalán történik.
      </footer>
    </>
  );
}
