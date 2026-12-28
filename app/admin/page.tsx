"use client";
import { useState } from "react";
import { boards, type Stay } from "../stays";
export default function Admin() {
  const [key, K] = useState(""),
    [list, L] = useState<Stay[] | null>(null),
    [msg, M] = useState(""),
    [busy, B] = useState(false);
  async function run(body?: object) {
    B(true);
    M("");
    try {
      const headers = {
        authorization: "Bearer " + key.trim(),
        "Content-Type": "application/json",
      };
      if (body) {
        const res = await fetch("/api/stays", {
          headers,
          method: "POST",
          body: JSON.stringify(body),
        });
        if (!res.ok) throw Error((await res.json()).error);
      }
      const res = await fetch("/api/stays?admin=1", { headers });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      L(data.stays);
      M(body ? "Mentve." : "");
      return true;
    } catch (e) {
      M(e instanceof Error ? e.message : "Hálózati hiba.");
      return false;
    } finally {
      B(false);
    }
  }
  return (
    <main className="wrap admin">
      <a href="/">← TravelVia</a>
      <h2>Szállásajánlatok</h2>
      {!list ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          <label>
            Admin kulcs
            <input
              type="password"
              autoComplete="current-password"
              required
              value={key}
              onChange={(e) => K(e.target.value)}
            />
          </label>
          <button className="go" disabled={busy}>
            Belépés
          </button>
        </form>
      ) : (
        <>
          <button
            onClick={() => {
              K("");
              L(null);
              M("");
            }}
          >
            Kilépés
          </button>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget,
                d = Object.fromEntries(new FormData(f));
              if (
                await run({
                  ...d,
                  city: String(d.city).trim().toUpperCase(),
                  guests: +d.guests,
                  stars: +d.stars,
                  price: +d.price,
                })
              )
                f.reset();
            }}
          >
            <label>
              Város IATA-kódja
              <input name="city" required placeholder="IST" maxLength={3} />
            </label>
            <label>
              Szálláshely
              <input name="name" required maxLength={100} />
            </label>
            <label>
              Érkezés
              <input type="date" name="arrival" required />
            </label>
            <label>
              Távozás
              <input type="date" name="departure" required />
            </label>
            <label>
              Felnőttek
              <input
                type="number"
                name="guests"
                defaultValue="2"
                min="1"
                max="6"
                required
              />
            </label>
            <label>
              Csillagok
              <input type="number" name="stars" required min="1" max="5" />
            </label>
            <label>
              Ellátás
              <select name="board">
                {boards.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Teljes szállásdíj minden főre (Ft)
              <input type="number" name="price" required min="1" />
            </label>
            <label>
              Nyilvános ajánlatlink
              <input type="url" name="url" required placeholder="https://" />
            </label>
            <button className="go" disabled={busy}>
              Mentés piszkozatként
            </button>
          </form>
          {list.map((s) => (
            <article key={s.id}>
              <strong>
                {s.city} · {s.name} ({s.stars}★)
              </strong>
              <p>
                {s.arrival} – {s.departure} · {s.guests} fő · {s.board} ·{" "}
                {s.price.toLocaleString("hu-HU")} Ft
              </p>
              <a href={s.url} target="_blank" rel="noreferrer">
                Forrás ↗
              </a>
              <button
                className="go"
                disabled={busy}
                onClick={() => run({ id: s.id, published: !s.published })}
              >
                {s.published ? "Elrejtés" : "Közzététel"}
              </button>
            </article>
          ))}
        </>
      )}
      <p role="status">{msg}</p>
    </main>
  );
}
