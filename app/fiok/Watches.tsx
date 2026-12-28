"use client";
import { useEffect, useState, useRef } from "react";
import { watches, type Watch } from "./watch-actions";
import { airports, type Profile, valid } from "./ranking";
import { codes } from "./codes";
import destinations from "../destinations.json";
import { hotelLink } from "../partner";
import "./watch.css";
const money = (n: number) => n.toLocaleString("hu-HU") + " Ft";
const date = (v: string) =>
  new Date(v).toLocaleString("hu-HU", {
    timeZone: "Europe/Budapest",
    dateStyle: "short",
    timeStyle: "short",
  });
const nameOf = (slug: string) =>
  destinations.find((d) => d.slug === slug)?.name || slug;
const dm = (v: string) => v.slice(8) + v.slice(5, 7);
const price = { type: "number", min: 1, max: 1000000000, required: true };
export default function Watches({
  today,
  saved,
}: {
  today: string;
  saved: Profile | null;
}) {
  const plus = (n: number) =>
    new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
  const base: Profile = valid(saved, today)
    ? saved
    : {
        origin: "DEB",
        start: plus(30),
        end: plus(33),
        people: 2,
        rate: 400,
        budget: 350000,
        style: "Bármilyen",
        countries: [],
      };
  const [p, set] = useState({ ...base, slug: "roma", kind: "flight" });
  const [items, update] = useState<Watch[]>([]),
    [busy, wait] = useState(true),
    [msg, say] = useState(""),
    lock = useRef(false);
  const patch = (x: Partial<typeof p>) => set({ ...p, ...x });
  async function run(...args: Parameters<typeof watches>) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    say("");
    try {
      let r = await watches(...args);
      if (r.items) update(r.items);
      say(r.message);
      if ((args[0] === "list" || args[0] === "create") && r.items) {
        const due = r.items.filter(
          (w) =>
            w.kind === "flight" &&
            w.start >= today &&
            (!w.checked ||
              Date.now() - Date.parse(w.checked) >
                (["error", "pending"].includes(w.status) ? 60000 : 1800000)),
        );
        for (const w of due.slice(0, 3)) {
          r = await watches("check", w.id);
          if (r.items) update(r.items);
          if (r.message) say(r.message);
        }
      }
    } catch {
      say("Megszakadt a kapcsolat. Próbáld újra.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  useEffect(() => {
    const choose = (e: Event) => {
      const d = (e as CustomEvent).detail;
      set({ ...d, kind: codes[d.slug] ? "flight" : "hotel" });
    };
    window.addEventListener("travel-choice", choose);
    void run("list");
    return () => window.removeEventListener("travel-choice", choose);
  }, []);
  const hotel = p.kind === "hotel";
  return (
    <section id="arfigyelo" className="tv-watch">
      <small>MY TRAVELVIA　 /　 ÁRAK</small>
      <h2>Árfigyelő</h2>
      <p>
        A fiók megnyitásakor legfeljebb három esedékes retúrjegyárat
        ellenőrzünk. A keresés 30 percig tárolt árakat is mutathat. A
        szállásárakat kézzel rögzítheted.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void run(
            "create",
            "",
            {
              ...p,
              hotel: String(f.get("hotel") || ""),
              target: Number(f.get("target")),
            },
            Number(f.get("price")),
          );
        }}
      >
        <div className="watch-types">
          {["flight", "hotel"].map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={p.kind === k}
              onClick={() => patch({ kind: k })}
            >
              {k === "flight" ? "Repülőjegy" : "Szállás"}
            </button>
          ))}
        </div>
        <div className="watch-fields">
          {!hotel && (
            <label>
              Indulás
              <select
                value={p.origin}
                onChange={(e) =>
                  patch({ origin: e.target.value as Profile["origin"] })
                }
              >
                {Object.entries(airports).map(([v, n]) => (
                  <option key={v} value={v}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Úti cél
            <select
              value={p.slug}
              onChange={(e) => patch({ slug: e.target.value })}
            >
              {[...destinations]
                .sort((a, b) => a.name.localeCompare(b.name, "hu"))
                .map((d) => (
                  <option
                    key={d.slug}
                    value={d.slug}
                    disabled={
                      !hotel &&
                      (!codes[d.slug] || d.name === airports[p.origin])
                    }
                  >
                    {d.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Érkezés / odaút
            <input
              type="date"
              required
              min={today}
              max={plus(364)}
              value={p.start}
              onChange={(e) => patch({ start: e.target.value })}
            />
          </label>
          <label>
            Távozás / visszaút
            <input
              type="date"
              required
              min={p.start || today}
              max={plus(365)}
              value={p.end}
              onChange={(e) => patch({ end: e.target.value })}
            />
          </label>
          <label>
            Utazók száma
            <select
              value={p.people}
              onChange={(e) => patch({ people: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Célár összesen (Ft)
            <input {...price} name="target" key={p.kind} />
          </label>
          {hotel && (
            <>
              <label>
                Szállás és szobatípus
                <input name="hotel" required maxLength={100} />
              </label>
              <label>
                Teljes tartózkodás (Ft)
                <input {...price} name="price" />
              </label>
            </>
          )}
        </div>
        {hotel && (
          <a
            href={hotelLink(nameOf(p.slug), p.people, p.start, p.end)}
            target="_blank"
            rel="noopener sponsored"
          >
            Szállások keresése ↗
          </a>
        )}
        <button
          disabled={
            busy ||
            !valid(p, today) ||
            (!hotel &&
              (!codes[p.slug] || nameOf(p.slug) === airports[p.origin]))
          }
        >
          Árfigyelő mentése
        </button>
        {!valid(p, today) && <p>Válassz későbbi visszautat egy éven belül.</p>}
      </form>
      <p aria-live="polite">
        {busy
          ? "Árak ellenőrzése…"
          : msg || (!items.length ? "Még nincs mentett árfigyelőd." : "")}
      </p>
      <div className="watch-list">
        {items.map((w) => {
          const isHotel = w.kind === "hotel",
            past = w.start < today,
            now = w.history[0]?.price,
            prev = w.history[1]?.price,
            hit = now <= w.target;
          const link = isHotel
            ? hotelLink(nameOf(w.slug), w.people, w.start, w.end)
            : "https://www.aviasales.com/search/" +
              w.origin +
              dm(w.start) +
              codes[w.slug] +
              dm(w.end) +
              w.people +
              "?marker=831316";
          return (
            <article key={w.id}>
              <small>
                {isHotel ? "Szállás · kézi rögzítés" : "Retúrjegy · Aviasales"}{" "}
                · {w.people} fő
              </small>
              <h3>
                {isHotel ? w.hotel + " · " : airports[w.origin] + " → "}
                {nameOf(w.slug)}
              </h3>
              <p>
                {w.start} – {w.end}
              </p>
              <p>Célár {money(w.target)}</p>
              {now && (
                <>
                  <strong>{money(now)}</strong>
                  <small>Legutóbbi ár · {date(w.history[0].at)}</small>
                  <b className={hit ? "hit" : ""}>
                    {hit
                      ? "Céláron vagy alatta"
                      : money(now - w.target) + " a célár felett"}
                  </b>
                  {prev && (
                    <p>
                      {now === prev
                        ? "Változatlan ár"
                        : (now < prev ? "Csökkenés " : "Emelkedés ") +
                          money(Math.abs(now - prev))}
                    </p>
                  )}
                  <details>
                    <summary>Ártörténet ({w.history.length})</summary>
                    {w.history.map((x) => (
                      <p key={x.at}>
                        {date(x.at)} · {money(x.price)}
                      </p>
                    ))}
                  </details>
                </>
              )}
              {w.checked && <small>Utolsó lekérés · {date(w.checked)}</small>}
              {past ? (
                <p>Az indulási dátum elmúlt.</p>
              ) : (
                <>
                  <div className="tv-alerts">
                    <label>
                      Napi e-mailes árértesítés
                      <select
                        value={w.alert_mode}
                        disabled={busy}
                        onChange={(e) =>
                          run("alerts", w.id, undefined, Number(e.target.value))
                        }
                      >
                        <option value={0}>Kikapcsolva</option>
                        <option value={1}>Csak célár elérése</option>
                        <option value={2}>Célár vagy árcsökkenés</option>
                      </select>
                    </label>
                    <small>
                      {isHotel
                        ? "Csak az általad rögzített szállásárakat vizsgáljuk."
                        : "Bekapcsolva naponta ellenőrizzük a retúrjegy árát, belépés nélkül is."}{" "}
                      A levelet a megerősített fiókcímedre kérheted. Az első
                      értesítés után csak új, alacsonyabb árról írunk.
                    </small>
                    {w.alert_sent && (
                      <small>
                        Legutóbbi elfogadott küldés · {date(w.alert_sent)}
                      </small>
                    )}
                    {w.alert_mode > 0 && w.alert_result === "failed" && (
                      <small>A legutóbbi küldés sikertelen volt.</small>
                    )}
                  </div>
                  {w.status === "empty" && (
                    <p>Most nincs találat erre az időszakra.</p>
                  )}
                  {w.status === "error" && (
                    <p>Az árforrás nem elérhető. Egy perc után próbáld újra.</p>
                  )}
                  <a href={link} target="_blank" rel="noopener sponsored">
                    {isHotel ? "Szállás keresése" : "Jegy ellenőrzése"} ↗
                  </a>
                  {!isHotel && (
                    <button disabled={busy} onClick={() => run("check", w.id)}>
                      Ár frissítése
                    </button>
                  )}
                  {(isHotel
                    ? (["record", "target"] as const)
                    : (["target"] as const)
                  ).map((op) => (
                    <details key={op}>
                      <summary>
                        {op === "record"
                          ? "Új szállásár rögzítése"
                          : "Célár módosítása"}
                      </summary>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void run(
                            op,
                            w.id,
                            undefined,
                            Number(new FormData(e.currentTarget).get("amount")),
                          );
                        }}
                      >
                        <label>
                          Új teljes összeg (Ft)
                          <input {...price} name="amount" />
                        </label>
                        <button disabled={busy}>Mentés</button>
                      </form>
                    </details>
                  ))}
                </>
              )}
              <button
                className="remove"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Törlöd ezt az árfigyelőt az ártörténetével együtt?",
                    )
                  )
                    void run("delete", w.id);
                }}
              >
                Figyelés törlése
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
