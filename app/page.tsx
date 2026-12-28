"use client";
import Fares, { cities } from "./Fares";
import { useState } from "react";
export default function Home() {
  const [from, F] = useState("DEB");
  const [to, T] = useState("");
  const [date, D] = useState("");
  const [budget, B] = useState("150000");
  const [people, P] = useState("2");
  const [mode, M] = useState("flight");
  const [searched, S] = useState(false);
  const [round, R] = useState(true);
  const [back, E] = useState("");
  return (
    <>
      <header>
        <a className="logo" href="/">
          ✈ Travel<span>Via</span>
        </a>
        <nav>
          <a href="#kereso">Kereső</a>
          <a href="#celok">Úti célok</a>
          <a href="#premium">Premium</a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="eyebrow">FEDEZD FEL A VILÁGOT</div>
          <h1>
            A világ közelebb van,
            <br /> mint gondolnád.
          </h1>
          <p>Utazz okosabban. Élj át többet.</p>
          <a className="cta" href="#kereso">
            Tervezd meg az utazásod →
          </a>
        </section>
        <section id="kereso" className="search">
          <div className="tabs">
            {[
              ["flight", "Repülőjegy"],
              ["hotel", "Szállás"],
              ["plan", "Útiterv"],
            ].map(([k, v]) => (
              <button
                key={k}
                className={mode === k ? "active" : ""}
                onClick={() => {
                  M(k);
                  S(false);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <form
            onChange={() => S(false)}
            onSubmit={(e) => {
              e.preventDefault();
              S(true);
            }}
          >
            <label>
              Indulás
              <select value={from} onChange={(e) => F(e.target.value)}>
                <option value="DEB">Debrecen</option>
                <option value="BUD">Budapest</option>
                <option value="VIE">Bécs</option>
              </select>
            </label>
            <label>
              Úti cél
              <input
                value={to}
                onChange={(e) => T(e.target.value)}
                placeholder="Bárhová"
                list="cities"
              />
              <datalist id="cities">
                {Object.entries(cities).map(([k, v]) => (
                  <option key={k} value={v}>
                    {k}
                  </option>
                ))}
              </datalist>
            </label>
            <label>
              Indulás dátuma
              <input
                type="date"
                value={date}
                onChange={(e) => D(e.target.value)}
              />
            </label>
            {mode === "flight" && (
              <>
                <label>
                  Utazás típusa
                  <select
                    value={round ? "both" : "one"}
                    onChange={(e) => {
                      R(e.target.value === "both");
                      E("");
                    }}
                  >
                    <option value="both">Oda-vissza</option>
                    <option value="one">Egyirányú</option>
                  </select>
                </label>
                {round && (
                  <label>
                    Visszaút dátuma
                    <input
                      type="date"
                      min={date}
                      value={back}
                      onChange={(e) => E(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
            <label>
              Felnőttek
              <select value={people} onChange={(e) => P(e.target.value)}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Keret (Ft, összesen)
              <input
                type="number"
                min="1"
                required
                value={budget}
                onChange={(e) => B(e.target.value)}
              />
            </label>
            <button className="cta" type="submit">
              Lehetőségek keresése
            </button>
          </form>
          {searched && (
            <div className="result">
              <h3>Utazási terv</h3>
              <p>
                {from} → {to || "Bárhová"} · {date || "Rugalmas időpont"} ·{" "}
                {people} fő · {Number(budget).toLocaleString("hu-HU")} Ft
              </p>
              {mode === "flight" ? (
                <Fares {...{ from, to, date, back, round, people, budget }} />
              ) : (
                <p>A külső keresőben ellenőrizd a részleteket.</p>
              )}
              <p>
                A külső keresőben külön ellenőrizd a dátumokat, a létszámot és a
                költségkeretet.
              </p>
              <a
                className="cta"
                target="_blank"
                rel="noreferrer"
                href={
                  mode === "hotel"
                    ? "https://www.booking.com/searchresults.hu.html?ss=" +
                      encodeURIComponent(to)
                    : "https://www.google.com/travel/flights?q=" +
                      encodeURIComponent(
                        "Flights from " +
                          from +
                          " to " +
                          (to || "anywhere") +
                          " " +
                          date +
                          (mode === "flight" && back ? " return " + back : ""),
                      )
                }
              >
                {" "}
                {mode === "hotel"
                  ? "Szállások keresése"
                  : "Repülőjegyek keresése"}{" "}
                ↗
              </a>
            </div>
          )}
        </section>
        <section id="celok" className="section">
          <small>INSPIRÁCIÓ</small>
          <h2>Merre indulnál?</h2>
          <div className="cards">
            {[
              ["🇬🇷", "Görögország", "Tengerpart és szigetek"],
              ["🇮🇹", "Olaszország", "Kultúra és gasztronómia"],
              ["🇪🇸", "Spanyolország", "Napfény és városi élmények"],
            ].map(([icon, name, desc]) => (
              <button
                className="destination"
                key={name}
                onClick={() => {
                  T(
                    (
                      {
                        Olaszország: "Róma",
                        Görögország: "Athén",
                        Spanyolország: "Barcelona",
                      } as Record<string, string>
                    )[name],
                  );
                  M("flight");
                  S(false);
                  document
                    .getElementById("kereso")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span>{icon}</span>
                <h3>{name}</h3>
                <p>{desc}</p>
                {name === "Olaszország"
                  ? "Róma"
                  : name === "Görögország"
                    ? "Athén"
                    : "Barcelona"}{" "}
                →
              </button>
            ))}
          </div>
        </section>
        <section id="premium" className="premium">
          <small>HAMAROSAN</small>
          <h2>TravelVia Premium</h2>
          <p>
            Árfigyelés, személyre szabott ajánlatok és intelligens útitervek.
            Fejlesztés alatt.
          </p>
        </section>
      </main>
      <footer>
        © TravelVia · 1.2 · A foglalás külső szolgáltatóknál történik.
      </footer>
    </>
  );
}
