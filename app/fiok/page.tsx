import BudgetPlanner from "./BudgetPlanner";
import {validBudget,type Budget} from "./budget";
import Watches from "./Watches";
import Suggestions from "./Suggestions";
import Email from "./Email";
import SessionGuard from "./SessionGuard";
import { logoutAll } from "./actions";
import { current } from "./auth";
import {
  access,
  logout,
  favorite,
  trip,
  updateTrip,
  deleteAccount,
  requestLink,
} from "./actions";
import { db } from "../admin/db";
import destinations from "../destinations.json";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "My TravelVia – Saját utazások",
  robots: { index: false, follow: false },
};
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const status = await searchParams;
  const error = status.error;
  const u = await current();
  const sql = u ? db() : null;
  const trips =
    u && sql
      ? await sql`SELECT *, departure::text AS date_text FROM travelvia_trips WHERE user_id=${u.id} ORDER BY departure`
      : [];
  const favorites =
    u && sql
      ? await sql`SELECT slug FROM travelvia_favorites WHERE user_id=${u.id}`
      : [];
  let plans: {id:string;payload:Budget}[] = [];
  let budgetAvailable=false;
  if(u && sql) { try { const rows=await sql`SELECT id,payload FROM travelvia_budgets WHERE user_id=${u.id} ORDER BY updated_at DESC`; plans=rows.filter(r=>validBudget(r.payload)).map(r=>({id:String(r.id),payload:r.payload as Budget})); budgetAvailable=true; } catch {} }
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Budapest",
  }).format(new Date());
  const upcoming = trips.filter((t) => String(t.date_text) >= today);
  const next = upcoming[0];
  const budget = upcoming.reduce((sum, t) => sum + Number(t.budget || 0), 0);
  const keys = ["documents", "hotel", "flight", "insurance"];
  const done = upcoming.reduce(
    (sum, t) =>
      sum +
      keys.filter((k) => Array.isArray(t.checklist) && t.checklist.includes(k))
        .length,
    0,
  );
  const total = upcoming.length * keys.length;
  return (
    <main className="wrap tv-account"><p><a className="tv-guide-main-link" href="/fiok/foglalasok">Foglalásaim ↗</a> · <a href="/fiok/dokumentumok">Dokumentumtár ↗</a> · <a href="/fiok/emlekeztetok">Emlékeztetők ↗</a> · <a href="/fiok/ellenorzolista">Ellenőrzőlista ↗</a></p>
      <div className="tv-account-top">
        <a href="/">← TravelVia főoldal</a>
        <a href="/uticelok">Úti célok felfedezése →</a>
      </div>
      <section className="tv-account-hero">
        <div>
          <small>MY TRAVELVIA · SAJÁT FIÓK</small>
          <h1>A következő kaland itt kezdődik.</h1>
          <p>Tervezd meg, mentsd el és kezeld utazásaidat egyetlen helyen.</p>
        </div>
      </section>
      <SessionGuard />
      {status.signedout && (
        <p role="status">Minden eszközről kijelentkeztél.</p>
      )}
      {status.deleted && (
        <p role="status">Töröltük a fiókodat és a mentett utazási adataidat.</p>
      )}
      {status.invalidlink && (
        <p role="alert">
          Ez a link lejárt vagy már felhasználtad. Kérj újat a fiókoldalon.
        </p>
      )}
      {status.ratelimited && (
        <p role="alert">Túl sok kérés. Próbáld újra 15 perc múlva.</p>
      )}
      {status.sent && (
        <p role="status">
          Ha a fiókhoz küldhető link, hamarosan e-mailt kapsz.
        </p>
      )}
      {status.unverified && (
        <p role="alert">
          Erősítsd meg az e-mail-címedet. Alább új linket kérhetsz.
        </p>
      )}
      {status.mailerror && (
        <p role="alert">Az e-mail küldése nem sikerült. Kérj új linket.</p>
      )}
      {status.verified && (
        <p role="status">E-mail megerősítve. Most beléphetsz.</p>
      )}
      {status.resetdone && (
        <p role="status">Jelszó módosítva. Lépj be az új jelszóval.</p>
      )}
      {error && (
        <p role="alert">
          A művelet nem sikerült. Ellenőrizd az adatokat, vagy próbáld később.
        </p>
      )}
      {!u ? (
        <div className="tv-account-grid">
          {["login", "register"].map((mode) => (
            <form key={mode} action={access}>
              <h2>
                {mode === "login" ? "Üdv újra!" : "Hozd létre a fiókodat"}
              </h2>
              <p>
                {mode === "login"
                  ? "Lépj be a mentett utazásaidhoz."
                  : "Mentsd el kedvenceidet és tervezz saját utazásokat."}
              </p>
              <input type="hidden" name="mode" value={mode} />
              <Email />
              <label>
                Jelszó (legalább 12 karakter)
                <input
                  name="password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
              </label>
              {mode === "register" && (
                <label>
                  <input type="checkbox" name="consent" required /> Tudomásul
                  veszem, hogy az e-mail-címem, mentett terveim és kedvenceim a
                  fiók működéséhez tárolásra kerülnek. A fiókom törölhető.
                </label>
              )}
              <button>
                {mode === "login" ? "Belépés" : "Fiók létrehozása"}
              </button>
            </form>
          ))}
          <form action={requestLink}>
            <h2>Fiók aktiválása vagy jelszó visszaállítása</h2>
            <Email />
            <button type="submit" name="purpose" value="verify">
              Aktiváló link újraküldése
            </button>
            <button type="submit" name="purpose" value="reset">
              Elfelejtett jelszó
            </button>
          </form>
        </div>
      ) : (
        <>
          <section className="tv-account-welcome">
            <div>
              <h2>Üdv a saját fiókodban!</h2>
              <p>{u.email}</p>
            </div>
            <form action={logout}>
              <button>Kijelentkezés</button>
            </form>
          </section>
          <section className="tv-journey-account-link"><div><h2>Mentett utazásaim</h2><p>Felhőbe mentett csomagtervek, utazási asszisztens, teendők és költségösszesítők.</p></div><div className="tv-calendar-account-actions"><a className="tv-guide-main-link" href="/fiok/utazasaim">Utazási központ megnyitása ↗</a><a className="tv-guide-main-link" href="/fiok/naptar">Utazási naptár ↗</a></div></section>
          <section className="tv-dashboard" aria-label="Utazói áttekintés">
            <h2>Utazói áttekintés</h2>
            <div className="tv-dashboard-stats">
              <div>
                <small>Közelgő utazások</small>
                <strong>{upcoming.length}</strong>
              </div>
              <div>
                <small>Kedvenc úti célok</small>
                <strong>{favorites.length}</strong>
              </div>
              <div>
                <small>Közelgő utazások kerete</small>
                <strong>{budget.toLocaleString("hu-HU")} Ft</strong>
              </div>
              <div>
                <small>Elvégzett teendők</small>
                <strong>
                  {done} / {total}
                </strong>
              </div>
            </div>
            <div className="tv-dashboard-next">
              <h3>Következő utazás</h3>
              {next ? (
                <>
                  <strong>{next.destination}</strong>
                  <p>
                    {next.date_text} ·{" "}
                    {Math.max(
                      0,
                      Math.round(
                        (Date.parse(next.date_text) - Date.parse(today)) /
                          86400000,
                      ),
                    )}{" "}
                    nap az indulásig
                  </p>
                  <p>
                    Felkészültség:{" "}
                    {
                      keys.filter(
                        (k) =>
                          Array.isArray(next.checklist) &&
                          next.checklist.includes(k),
                      ).length
                    }{" "}
                    / 4 teendő
                  </p>
                </>
              ) : (
                <p>Még nincs közelgő utazásod. Hozd létre az első tervedet!</p>
              )}
              <nav aria-label="Gyors műveletek">
                <a href="#koltsegtervezo">Költségtervező</a>
                <a href="#arfigyelo">Árfigyelő</a>
                <a href="#ajanlatok">Neked ajánljuk</a>
                <a href="#uj-utazas">+ Új utazás</a>
                <a href="#mentett-utazasok">Mentett utazások</a>
                <a href="/uticelok">Úti célok</a>
              </nav>
            </div>
          </section>
          <Suggestions
            today={today}
            saved={u.preferences}
            favorites={favorites.map((f) => f.slug)}
          />
          <BudgetPlanner plans={plans} available={budgetAvailable}/>
          <Watches today={today} saved={u.preferences} />
          <div className="tv-account-grid">
            <form id="uj-utazas" action={trip}>
              <h2>Új utazás</h2>
              <label>
                Úti cél
                <input name="destination" required maxLength={120} />
              </label>
              <label>
                Indulás
                <input name="departure" type="date" required />
              </label>
              <label>
                Keret (Ft)
                <input
                  name="budget"
                  type="number"
                  min="0"
                  max="1000000000"
                  required
                />
              </label>
              <label>
                Jegyzet
                <textarea name="notes" maxLength={2000} />
              </label>
              <button>Utazás mentése</button>
            </form>
            <form action={favorite}>
              <h2>Kedvencek</h2>
              <select name="slug">
                {destinations.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button>Mentés</button>
            </form>
          </div>
          {favorites.map((f) => (
            <form key={f.slug} action={favorite}>
              <input type="hidden" name="slug" value={f.slug} />
              <a href={"/uticelok/" + f.slug}>
                {destinations.find((d) => d.slug === f.slug)?.name || f.slug}
              </a>{" "}
              <button name="remove" value="1">
                Eltávolítás
              </button>
            </form>
          ))}
          <h2 id="mentett-utazasok">Mentett utazások</h2>
          <div className="tv-account-grid">
            {trips.map((t) => (
              <form key={t.id} action={updateTrip}>
                <input type="hidden" name="id" value={t.id} />
                <h3>{t.destination}</h3>
                <p>
                  {t.date_text} ·{" "}
                  {Math.max(
                    0,
                    Math.ceil(
                      (Date.parse(t.date_text) - Date.now()) / 86400000,
                    ),
                  )}{" "}
                  nap az indulásig
                </p>
                <p>
                  {Number(t.budget).toLocaleString("hu-HU")} Ft · {t.notes}
                </p>
                {[
                  ["documents", "Úti okmányok"],
                  ["hotel", "Szállás"],
                  ["flight", "Repülőjegy"],
                  ["insurance", "Biztosítás"],
                ].map(([k, label]) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      name={k}
                      defaultChecked={
                        Array.isArray(t.checklist) && t.checklist.includes(k)
                      }
                    />{" "}
                    {label}
                  </label>
                ))}
                <button>Teendők mentése</button>
                <button name="remove" value="1">
                  Utazás törlése
                </button>
              </form>
            ))}
          </div>
          <section className="tv-security">
            <h2>Fiók és adatvédelem</h2>
            <p>
              <a href="/fiok/adataim" download>
                Fiókadataim és utazási beállításaim letöltése (JSON)
              </a>
            </p>
            <a href="/tajekoztato/adatkezeles">Adatkezelési tájékoztató</a>
            <form action={logoutAll}>
              <button>Kijelentkezés minden eszközről</button>
            </form>
          </section>
          <details className="tv-danger">
            <summary>Fiók végleges törlése</summary>
            <form action={deleteAccount}>
              <p>A törlés végleges. Előtte letöltheted az adataidat.</p>
              <label>
                <input type="checkbox" name="confirmDelete" required /> A
                fiókommal együtt törlöm az utazásaimat és a kedvenceimet is.
              </label>
              <label>
                Jelszó megerősítése
                <input
                  type="password"
                  name="password"
                  required
                  maxLength={128}
                />
              </label>
              <button>Fiók és mentett adatok törlése</button>
            </form>
          </details>
        </>
      )}
    </main>
  );
}
