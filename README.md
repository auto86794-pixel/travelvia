# TravelVia 1.3

A teljes csomag a projekt gyökerébe kerül. A .git, .env.local és a meglévő Vercel változók megmaradnak.
Node 22.18+ vagy 24. Helyben npm ci, npm run dev. Ellenőrzés npm run build és node tests/check.mjs.
A teszthez nincs szükség éles kulcsra.

## Éles környezet
A TravelVia Vercel projektben a korábbi TRAVELPAYOUTS_API_TOKEN és a két NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE változó mellett a TRAVELVIA_DATABASE_URL a Neon szerveroldali kapcsolata. Titkos változók nem kerülhetnek a kliensbe. A frankfurti TravelVia adatbázisban a sql/schema.sql szerinti tábla már létezik. Másik adatbázisnál a séma egyszer futtatandó.

A három reptérhez külön kérés készül, repterenként legfeljebb 250 korábbi jegyárral. A lista a kapott mintát szűri. A közvetlen járatok jelölőnégyzetével az API-tól is kérhetők közvetlen utak. A kártyák a jegyek indulási dátumai közötti különbségből számolnak, az éjszakák nem foglalt szálláséjszakák. A létszám és a keret szerinti szűrés helyben történik. A partneri jóváírást a Travelpayouts Reports menüben ellenőrizd. Az árak korábbi keresésekből származnak. A szállás és az útiterv külső keresőt használ.
A Neon táblába az útvonal, a megadott dátumok és a lekért ajánlatok kerülnek. Nincs felhasználói azonosító. A 30 percnél régebbi eredmények kimaradnak az olvasásból és a következő sikeres mentés törli őket. A válasz cache mezője saved, hit, off vagy unavailable. A működés ellenőrzéséhez indíts kétszer azonos keresést 30 percen belül. A második válaszban hit várható. A keresés adatbázishiba esetén is működhet az Aviasales szolgáltatással.
A Drive marketinghozzájárulás után indul. A visszavonás nem törli a külső sütiket.
A városlista forrása https://api.travelpayouts.com/data/hu/cities.json magyar névkiegészítésekkel. Ritkább helyek nemzetközi néven, hiányzó nevek kóddal jelennek meg.
A képek helyi WebP változatok. A hiányzó városfotókat semleges repülőgépszárny helyettesíti.

## Képforrások
- santorini https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff
- rome https://images.unsplash.com/photo-1552832230-c0197dd311b5
- italy https://images.unsplash.com/photo-1523906834658-6e24ef2386f9
- istanbul https://images.unsplash.com/photo-1524231757912-21f4fe3a7200
- london https://images.unsplash.com/photo-1513635269975-59663e0ac1ad
- paris https://images.unsplash.com/photo-1502602898657-3e91760cbb34
- barcelona https://images.unsplash.com/photo-1583422409516-2895a77efded
- wing https://images.unsplash.com/photo-1436491865332-7a61a109cc05
- athens https://images.unsplash.com/photo-1555993539-1732b0258235
- dubai https://images.unsplash.com/photo-1512453979798-5ea266f8880c

## 1.4 – új tartalmi modul
10 úti cél, magazin, 3 tájékoztató oldal, kibővített sitemap. Nincs új SQL. A NEXT_PUBLIC_BOOKING_PARTNER_URL csak jóváhagyott partnerlink lehet; megadása esetén általános céloldalra visz, nem továbbítja a keresési paramétereket. Üresen a normál Booking kereső működik, jutalék nem igazolt. Az üzemeltető és kapcsolat változókat töltsd ki, az adatkezelési szöveget véglegesítsd publikálás előtt. A Drive engedélyezését külön ellenőrizd a partnerfeltételek alapján. Kattintásmérés még nincs.

## 1.5 Destination Explorer
50 úti cél, 20 ország, kereső és kategóriaszűrő, szezonális ajánlások és szerkesztői napi költségbecslések. Az új célok saját fotó nélkül jelennek meg. A katalógus statikus JSON; a meglévő Neon gyorsítótár változatlan. Affiliate mérés későbbi verzióban. Új SQL vagy környezeti változó nem szükséges.

## 1.6 – Travel Planner
Új útvonal: `/utazastervezo`. 50 úti cél, 1–30 éjszaka, szerkeszthető napi programok, költségbecslés, helyi mentés és böngészős PDF-nyomtatás. A repülőjegy árát a felhasználó adja meg; a keresőre külön link vezet. Nem kell új SQL vagy környezeti változó. A Booking.com jóváhagyás továbbra is szükséges a jutalékhoz.

## 1.7 Marketplace
Run `sql/marketplace-1.7.sql` in the existing Neon database for daily aggregate click counts. No personal identifiers are stored in this table. Counts are approximate, not unique visitors or conversions. If the database is unavailable the redirect still works. Activate only approved partners: set `TRAVELVIA_PARTNER_<ID>_URL` to the approved HTTPS link and `TRAVELVIA_PARTNER_<ID>_ENABLED=true`, then redeploy. See `.env.example`. No partner is enabled by default. Destination context is displayed locally, not appended to partner URLs. Confirm each program permits redirect-based tracking before enabling. No dashboard yet; query `SELECT * FROM public.travelvia_partner_clicks ORDER BY day DESC;` in Neon. Finalize legal notices and retention policy before activation.

## 1.8 Admin Center
Run sql/admin-1.8.sql, set TRAVELVIA_ADMIN_PASSWORD and TRAVELVIA_ADMIN_SECRET as server-only secrets, redeploy, then visit /admin. Existing partner environment settings remain fallback until an admin override is saved. Destination editing affects detail pages and their SEO descriptions, not static explorer/planner data. Articles appear on /magazin. CSV exports click counts, not revenue. Use a unique high-entropy password; login rate limiting is not included in this release.

## 2.0 Travel Assistant
Public route /ai-asszisztens. No new SQL. Local recommendations work without API key. Optional OpenAI server-side generation: set TRAVELVIA_AI_API_KEY, TRAVELVIA_AI_MODEL and TRAVELVIA_AI_ENABLED=true only after configuring provider spending controls and external rate limiting; no distributed rate limiter is included. Update privacy notice before enabling external AI. Costs are estimates, not live fares. Origin is informational. Existing 1.9 database remains unchanged.

## 2.2 SEO & GEO
Egyedi canonical és megosztási metaadatok a főoldalon, gyűjtőoldalakon, ország- és úti cél oldalakon. WebSite, BreadcrumbList, TouristDestination és CollectionPage strukturált adatok, látható GYIK és kapcsolódó útikalauzok. A sitemap meglévő nyilvános URL-jeit megtartja; az admin és API nincs benne. Nincs új SQL vagy API-kulcs. A Search Console-ban a sitemap.xml beküldése és URL-ellenőrzés szükséges. A költségbecslések nem élő árak. A keresési és AI-megjelenés nem garantált.

## 2.3 Partnerközpont
/admin/partners: kilenc partner, jelentkezési állapot, megjegyzés, jóváhagyott link és aktiválás. A meglévő 1.8 és 1.9 táblák használatosak. A régi környezeti változók alapértelmezésként megmaradnak; admin mentés felülírja őket. Booking.com esetén jóváhagyott link hiányában normál, nem affiliate keresés nyílik. Aktív affiliate link változtatás nélkül kerül átadásra; a cél és dátum nem feltétlenül kerül át. A kattintások átirányítási kérések, nem igazolt egyedi látogatók vagy foglalások. Automatikus jutalék API nincs, az 1.9 kézi elszámolása megmarad. AI aktiválás nem szükséges.

## 2.4 My TravelVia
Run `sql/accounts-2.4.sql` before deployment. Uses existing TRAVELVIA_DATABASE_URL. `/fiok` supports local accounts, favorites, manual trip plans, checklist and deletion. Email ownership verification and password reset are not implemented; do not promote public registration until these and privacy notice are completed. No automatic planner import. Login rate limits are basic and use Vercel forwarded IP.

## 2.4.1 – My TravelVia Professional
Kiemelt fiókgomb, mobil navigáció, új fiókfelület. Nincs SQL-módosítás. Az e-mail-megerősítés és jelszó-visszaállítás a következő verzió feladata.

## 2.4.2 – Fiókbiztonság
A telepítés előtt ellenőrizd a Neon sémát, majd futtasd a `sql/accounts-2.4.2.sql` migrációt. Vercel Production: `BREVO_API_KEY`, `TRAVELVIA_MAIL_FROM` (Brevo-ban hitelesített feladó), `TRAVELVIA_PUBLIC_URL=https://www.travelvia.hu`. A korábbi fiókok adatai megmaradnak, de aktiváló linkkel kell igazolniuk az e-mail-címet; a korábbi munkamenetek nem adnak hozzáférést addig. Tesztelendő: regisztráció, aktiválás, újraküldés, lejárt link, jelszócsere, régi jelszó és munkamenet elutasítása. A migrációt és az éles küldést ez a csomag nem futtatja automatikusan.

## 2.4.2.1 Hotfix
Safe account-mail diagnostics in Vercel runtime logs: search `[account-mail]`. No email addresses, tokens, API keys or raw provider responses are logged. No SQL migration. Retry activation after deployment.

## 2.4.4 – Fiókvédelem és mobilnézet

A 2.4.3-as verzióról frissítve nincs új SQL vagy környezeti változó. A /fiok oldalon a gyakori elírásokat javításra ajánljuk fel, az eredeti cím külön megerősítéssel megtartható. Az indulás napját budapesti idő szerint számoljuk.

A Fiók és adatvédelem részben elérhető a személyes JSON-export és az összes munkamenet lezárása. A letöltött fájl személyes adatokat tartalmaz. A végleges törléshez a jelszó és külön jelölőnégyzet szükséges. A törlést csak erre létrehozott tesztfiókon próbáld ki.

Telepítés után ellenőrizd a /fiok oldalt és a saját tesztcímedre küldött levél kézbesítését. Az aktiváló link megnyitása után a Megerősítés gomb véglegesíti az aktiválást.

## 2.5.1 – Neked ajánljuk

A 2.4.4-es verzióról frissítve a mentéshez előbb futtasd le a Neon SQL Editorban a sql/preferences-2.5.1.sql fájlt a TravelVia adatbázison. Az egyetlen új oszlop opcionális, a művelet megismételhető. Nincs új környezeti változó. Teszteléshez futtasd a node tests/ranking.cjs és az npm run build parancsokat.

A /fiok#ajanlatok blokk az 50 úti cél közül kihagyja az indulási várost. A számítás a két határnapot is beleszámolja. A napi EUR-becslés megosztott szállást, étkezést és helyi közlekedést fedez. A 400 Ft/EUR induló érték szerkeszthető tervezési feltételezés. Az ország és a stílus előny, más helyszínek is megjelenhetnek. A wellness, családi és luxuscímkék szerkesztői javaslatok. A keret összevetése először a helyi költségeket használja. Jegyár csak külön lekérésre kerül az összegbe, az elérhető városkódokra. A külső szálláskeresés a megadott létszámot felnőttként kezeli.

## 2.5.2 – Árfigyelő

Telepítési sorrend a 2.5.1 után

1. A TravelVia Neon-adatbázisán futtasd le a sql/watch-2.5.2.sql fájlt. Az új travelvia_watches tábla az adatletöltéshez is szükséges. A fájl újból futtatható.
2. Telepítsd a projektet a megszokott Git és Vercel folyamattal. Új környezeti változó nincs. A repülőjegyárhoz a meglévő TRAVELPAYOUTS_API_TOKEN szükséges.
3. Bejelentkezve nyisd meg a /fiok#arfigyelo részt. A célár a teljes csoportra vonatkozik. A szállásnál a teljes időszak díját hasonlítsd össze azonos szobatípusra, ellátásra és lemondási feltételekre.

A fiókoldal megnyitása és az új figyelő mentése legfeljebb három esedékes retúrjegyárat kér le. A sikeres és üres keresések 30 percig nem indulnak újra. Hiba után 1 perc múlva lehet próbálkozni. A találat a szolgáltató tájékoztató egységára szorozva az utasok számával. A végleges ár és a helyek elérhetősége a foglalási oldalon ellenőrizhető. A szálláskereső külső link, a szállásárakat kézzel kell rögzíteni. A rendszer figyelőnként az utolsó 30 árat tárolja. A figyelők törlése végleges. A fióktörlés a hozzá tartozó árfigyelőket is eltávolítja. Folyamatos háttérfolyamat és automatikus árértesítő e-mail ebben a verzióban nincs.

## 2.5.3 – Napi árértesítés

1. A 2.5.2-es TravelVia Neon-adatbázisban futtasd le a sql/alerts-2.5.3.sql fájlt. Az öt új mező meglévő figyelőknél is kikapcsolt állapotot ad. Az SQL megismételhető.
2. Vercel → TravelVia → Settings → Environment Variables → Production. Állítsd be a CRON_SECRET változót érzékeny értékként. A generáláshoz futtasd helyben a következő parancsot, és az eredményét közvetlenül a Vercelbe másold. Ne kerüljön a projektbe vagy üzenetbe.

    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

3. A meglévő BREVO_API_KEY, TRAVELVIA_MAIL_FROM, TRAVELVIA_PUBLIC_URL (https://www.travelvia.hu), TRAVELPAYOUTS_API_TOKEN és TRAVELVIA_DATABASE_URL szükséges. A Git-telepítésben szerepeljen a vercel.json. Ellenőrizd a Cron Jobs listában az /api/cron/prices útvonalat (06 UTC, napi egy futás).
4. A /fiok#arfigyelo oldalon a saját figyelőd kártyáján választhatsz célárat vagy célárat és árcsökkenést. A szállásár továbbra is kézi adat. Az első céláron vagy az alatt lévő árról értesítés érkezhet. A második mód az első levél előtt az előző ellenőrzéshez vagy a bekapcsoláskor ismert árhoz is hasonlít. Az első levél után csak a korábban elküldöttnél alacsonyabb ár válthat ki levelet. Kikapcsolás után a rendszer a korábbi küldési dátumot megőrzi. Az indulás napja után az ellenőrzés megszűnik.

A Vercel naplóban a [daily-prices] szűrő adja az összesítést. Az accepted a Brevo által átvett kérések száma. Az empty üres találat, az unavailable árforráshiba, a failed feldolgozási vagy küldési hiba. A remaining az aznap még fel nem dolgozott figyelők száma. Egy futás legfeljebb 100 figyelőt választ ki, és 32 másodperc után nem indít új ellenőrzést. Nagyobb terhelésnél külön feldolgozási sor szükséges. A napi zárolás miatt hibánál a következő napi futás próbálja újra, ha az ár még megfelel. A tesztparancs Node 24 alatt node tests/alerts.mjs.

## 2.6.0 – Ajánlatok továbbfejlesztése
A fiók Neked ajánljuk modulja helyi költség szerinti szűrést, három rendezést és keretösszesítést kapott. A repülőjegy keresése külön, kérésre történik; a helyi becslés nem élő szállásár. Nincs új SQL vagy környezeti változó. A 2.5.3 cron változatlan.

## 2.6.1
My TravelVia → Neked ajánljuk: legfeljebb három cél összehasonlítása, azonos utazási paraméterekkel, külön indítható jegyárkereséssel. A helyi költségek becslések; hiányzó jegyár esetén nincs teljes költségrangsor. Nincs új SQL vagy környezeti változó. Teszt: `node tests/comparison.cjs`.

## 2.6.3
Run sql/statistics-2.6.3.sql before deployment. Admin statistics: /admin/statistics. Flight API request counts begin with this release; UTC daily buckets.

## 2.7.0 – Ingyenes utazási asszisztens
Az /ai-asszisztens helyi szabályalapú számítást használ, külső AI API nélkül. Mindhárom ajánlat napi terve kiválasztható. A meglévő API útvonal is kizárólag helyi ajánlást ad. Nincs új SQL vagy környezeti változó. Az árak becslések, nem élő ajánlatok; a természetes nyelvű keresés későbbi fejlesztés.

## 2.8.0 – SEO/GEO
A meglévő www.travelvia.hu canonical host változatlan. Deduplicált nyilvános sitemap, egységes robots, Organization/WebSite JSON-LD, morzsák, belső linkek, llms.txt. Nincs SQL vagy új környezeti változó. Telepítés után ellenőrizd a canonical host átirányítását, a sitemap.xml, robots.txt és llms.txt elérhetőségét, majd küldd be a sitemapet a Search Console-ban. Az llms.txt nem garantál AI-indexelést. A robots nem hozzáférés-védelem.

## 2.8.1 – Útikalauzok
Az 50 meglévő úti cél egyedi szerkesztői tanácsot, 3/5/7 napos helyi költségbecslést, magyarországi indulási keresőlinkeket és a látható GYIK-kal egyező FAQPage adatot kapott. A sitemap már automatikusan tartalmazza a destinations.json összes elemét; új duplikált útvonal nincs. A költségek a korábbi becslésekből számolódnak, nem élő árak. A közvetlen járatok elérhetősége nincs igazolva. Nincs új SQL, környezeti változó vagy fizetős API. A GYIK strukturált adat nem garantál Google rich result megjelenést.

## 2.8.2 – Integrált úti cél felfedező
A már meglévő Úti célok menüpont alatt mind az 50 útikalauz elérhető. A főoldali képes kártyák közvetlenül a kalauzokhoz és az előre kitöltött járatkeresőhöz vezetnek. A régi, ismétlődő inspirációs blokk helyett egységes kártyarendszer, hétvégi válogatás, valamint Debrecen és Budapest indulási ötletei jelennek meg. A magazin továbbra is önálló, a kalauzokhoz kapcsolódó tartalmi oldal.

A katalógusban ország, utazási stílus, ékezetfüggetlen keresés, 3/5/7 napos helyi költségkeret és rendezés választható. A megadott EUR/fő keret a teljes kiválasztott időtartam felső helyi becslésével kerül összevetésre (szállás, étkezés, helyi közlekedés; repülőjegy nélkül). A hétvégi és indulási ötletek szerkesztői válogatások, nem élő menetrendi vagy népszerűségi adatok. Az egyedi városfotóval még nem rendelkező úti céloknál semleges grafikus kártya jelenik meg más város képének használata helyett. A kalauzok három kapcsolódó úti célt mutatnak és közvetlenül a megfelelő IATA-kóddal töltik ki a keresőt, ahol támogatott. A szűréshez nincs új API, SQL, környezeti változó vagy külső szolgáltatás. A sitemap URL-jei változatlanok.

A 2.8.1 után cseréld a projektfájlokat a 2.8.2 csomagra és pushold a megszokott Git/Vercel folyamattal. Teszt: `node tests/discovery.mjs`, `npm run build`. Vercel után ellenőrizd a /, /uticelok, /uticelok/roma, /uticelok/praga, /sitemap.xml oldalakat és a debreceni/budapesti előre kitöltött keresést. A szűrőválasztás nem módosítja a canonical URL-t.

## 2.8.3 – Tematikus utazási ötletközpont
Új gyűjtőoldal: /utazasi-otletek. Öt tematikus és négy évszak szerinti SEO-oldal indul. Minden válogatás a meglévő 50 útikalauz adatbázisából dolgozik, külön leírással, választási szempontokkal, helyi költségbecsléssel, kapcsolódó útikalauzokkal, repülőjegy- és szálláskeresési linkekkel. Az új oldal a fő navigációból, főoldalról, úticélkatalógusból, egyedi útikalauzokból és magazinból is elérhető. A tíz új nyilvános URL automatikusan bekerül a sitemapbe és a központ az llms.txt-be. Mindegyik gyűjtőoldal egyedi canonical/metadata és látható listájával egyező ItemList strukturált adatot kapott.

Az olcsóbb utazási ötletek feltétele a napi legfeljebb 150 EUR/fő felső helyi becslés (három nap: 450 EUR/fő), repülőjegy nélkül. Törökország és az Egyesült Arab Emírségek ebben az európai válogatásban nincsenek benne. A romantikus, családi és prémium kategóriák szerkesztői válogatások, nem élő árak, népszerűségi rangsorok vagy szállásminősítések. A prémium kategóriában is az eredeti általános helyi becslés látható, nem luxusszolgáltatás-ár. A szezonális listák a meglévő ajánlott időszak és az évszak hónapjainak legalább egyhónapos átfedése alapján legfeljebb 12 célt válogatnak. A téli lista jelenleg csak Dubajt és Abu-Dzabit tartalmazza. A családi kártyák nem külön gyermekárakat, hanem a szokásos fejenkénti becslést mutatják. A szállásfoglalás a külső szolgáltatónál történik.

Új SQL, környezeti változó vagy fizetős API nincs. Tesztelés: `node tests/themes.mjs`, `node tests/discovery.mjs`, `npm run build`. Vercel deploy után ellenőrizd a /utazasi-otletek, /utazasi-otletek/romantikus-hetvegek, /utazasi-otletek/teli-utazasok és /sitemap.xml oldalakat. A meglévő útvonalak és a canonical domain változatlanok.

## 2.8.4 – Nyilvános intelligens utazásajánló
Új oldal: /utazasajanlo. Regisztráció nélkül, böngészőben futó ajánlás az 50 meglévő útikalauz és a fiókos rangsorolómotor alapján. Debrecen/Budapest/Bécs indulás, konkrét dátumok (2–30 nap, legfeljebb 365 nappal előre), 1–6 utazó, teljes csoportkeret Ft-ban, utazási stílus, kézi tervezési árfolyam és opcionális utazási tartalék. A romantikus stílus a tematikus válogatásból származik, a többi stílus a korábbi fiókos motorból. Az ajánló a saját indulási várost kihagyja és az útikalauzok javasolt időszakának az egész utazással való átfedését értékeli. A sorrend először a költségkerethez való illeszkedést, majd a stílust, szezonális illeszkedést és költséget használja. Szűrés: minden, alsó becslés beleférhet, felső becslés beleférhet; külön stílusszűrés és rendezés.

A helyi költségsáv: napi EUR/fő szerkesztői becslés × napok (indulás és hazautazás is) × létszám × megadott Ft/EUR. A 400 Ft/EUR alap csak kézi tervezési feltételezés, nem élő árfolyam. A teljes kerethez először a helyi költséget és az opcionális oda-vissza utazási tartalékot viszonyítjuk; üres tartaléknál az utazás nem szerepel. A felület ezt minden eredménynél jelzi. A szállás/étkezés/helyi közlekedés becsült, nem aktuális ár. A prémium és családi kategória nem konkrét luxus- vagy gyermekárat jelent. Az indulási város nem igazol járatelérhetőséget.

Kártyánként külön kérésre a meglévő /api/flights végponttal ellenőrizhető a választott dátumra és járatkódra korábban talált tájékoztató retúrjegyár (a szolgáltatói egységár × létszám). A számítás a jegyárat az opcionális tartalék helyett teszi a helyi költségsávhoz, nem adja össze a kettőt. A rangsor változatlan. Hiányzó járatkódnál illetve belföldön nincs direkt jegyárlekérés. Az új oldal nem kér le automatikusan repülőjegyárakat. A főoldali járatkereső átveszi az indulást, úti célt, dátumokat, létszámot és a jegyre szánt keretet (a kézi tartalékot vagy a helyi alsó becslés utáni maradékot, minimum 1 Ft); ezek módosíthatók. A szálláslink dátumot és létszámot ad át, felnőttként kezelve az utazókat. A tervező link dátumot, létszámot és árfolyamot tölt ki, nem ment automatikusan. Érvénytelen URL-paramétereket figyelmen kívül hagyunk.

A főoldal, navigáció, katalógus, utazási ötletközpont és AI-asszisztens közvetlenül eléri az ajánlót. A sitemap és llms.txt új bejegyzése megőrzi a korábbi oldalakat. Új SQL, fizetős API vagy környezeti változó nincs. A /api/flights meglévő konfigurációja szükséges a választható jegyárlekéréshez. Teszt: `node tests/advisor.cjs`, `node tests/ranking.cjs`, `npm run build`. Vercel után ellenőrizd az /utazasajanlo oldalt, az ajánlási szűrőket, az előre kitöltött keresőt és a sitemap.xml-t.

## 2.8.5 – Intelligens utazás-összehasonlító
Az /utazasajanlo eredménykártyáin jelölj ki 2–3 úti célt az összehasonlításhoz. A kijelölés szűrés, rendezés és további találatok megjelenítése közben megmarad. A közös összehasonlító táblázat ugyanarra a dátumra és létszámra mutatja a helyi költségsávot, az opcionális kézi utazási tartalékkal számolt tervet, a korábban talált retúrjegyárat, a helyi költség + jegyár összegét, a felső becslés utáni keretmaradványt/túllépést, a stílust és a teljes utazás szezonális illeszkedését. A jegyár kérése kártyánként vagy egyszerre a kiválasztott, támogatott úti célokra indítható. Ugyanarra a keresésre a kártya és a táblázat közös állapotot használ; ismételt lekérés csak sikertelen/üres válasznál indítható. Új feltételek megadása törli a kijelöléseket és a korábbi jegyárakat, a folyamatban lévő kéréseket megszakítja.

A legkedvezőbb helyi becslés a legkisebb felső helyi költség, a legkedvezőbb teljes becslés a legkisebb felső helyi + retúrjegy költség, de az utóbbi kiemelés csak akkor jelenik meg, ha minden összehasonlított célhoz találtunk jegyárat. Egyenlő érték esetén minden azonos eredmény kiemelt. A stílus- és szezonilleszkedés a választott stílust, majd az ajánlott időszakba eső napok számát veszi figyelembe, a kerettől függetlenül; ha nincs sem stílusmegfelelés, sem ajánlott nap, nincs pozitív illeszkedési kiemelés. A kézi tartalék és a talált jegyár nem adódik össze. A korábbi jegyárak tájékoztató jellegűek, nem foglalási garanciák. A belföldi, nem támogatott vagy jegyár nélküli céloknál csak a helyi/tervezési becslés adható; a hiányzó jegyárat nem tekintjük nullának. Google indexelési útvonalak, canonical és sitemap változatlanok. Mobilon a táblázat helyben görgethető. Nincs új SQL, környezeti változó vagy fizetős API. Teszt: `node tests/compare-advisor.cjs`, `node tests/advisor.cjs`, `npm run build`.

## 2.8.6 – Intelligens utazási csomagtervező
A meglévő /utazastervezo oldal három választható költségszintes csomagtervezővé alakult. A nyilvános ajánló vagy összehasonlító Útiterv és csomag hivatkozása átadja az úti célt, indulási repülőteret, dátumokat, létszámot, tervezési árfolyamot, teljes keretet, opcionális tartalékot és – ha rendelkezésre áll – a korábban talált csoportos retúrjegyárat. A jegyár elsőbbséget élvez a tartalékkal szemben, nem adódnak össze. Ha az utazási költség hiányzik, csak a helyi költség látható, nem jelenik meg igazolt teljes összeg. A kézi nulla külön megadott érték. Az útvonal, létszám vagy dátumok módosításakor a korábbi utazási költség törlődik. A csomagtervező közvetlen használata legfeljebb 12 főt és 30 éjszakát kezel; a járatkereső legfeljebb 6 fős keresést támogat.
A három költségszint a meglévő helyi napi költségsáv alsó, középső és felső becslését használja azonos nap × fő × árfolyam alapon. A helyi összeg felosztása becslés: szállás 50%, étkezés 25%, programok 15%, helyi közlekedés 10%; a kerekítés maradéka a helyi közlekedéshez kerül. A teljes becslés helyi összeg + megadott csoportos utazási költség; a keretértékelés jelzi, ha csak helyi becslés alapján számol. A 2.8.5-ben szereplő csomag- és útvonalbecslések teljes csoportösszegei megőrződnek. A partneri szálláskeresés és a járatkereső a meglévő útvonalakat használja. A csomagterv egyéni kalkuláció, nem értékesített vagy garantált áras utazási csomag. Napi programok átírhatók, a nyomtatás/PDF nézet a teljes megadott szöveget és a checklistát tartalmazza. A helyi mentés v2 kulccsal működik; a korábbi v1 mentést beolvassa és a per-fő jegyárat csoportösszeggé alakítja (a régi alapértelmezett nulla ismeretlenként kezelve). A linkből átvett új terv nem írja felül automatikusan a mentett tervet. Nincs új SQL, környezeti változó, fizetős API vagy sitemap útvonal. Teszt: `node tests/package-planner.cjs`, `node tests/advisor.cjs`, `node tests/compare-advisor.cjs`, `npm run build`.

## 2.8.7 – My TravelVia utazási központ
**Telepítés előtt** futtasd le a `sql/journeys-2.8.7.sql` fájlt a meglévő TravelVia Neon-adatbázison. Egy új, fiókhoz kötött `travelvia_journeys` tábla és index jön létre; a korábbi utazások, kedvencek, árfigyelők és költségtervek változatlanok. A script tranzakciós, megismételhető, meglévő adatot nem töröl. Új környezeti változó nincs. Az éles SQL-t külön jóváhagyás után futtasd.
A /fiok/utazasaim privát oldal a My TravelVia fiókból, az ajánlóból és a csomagtervezőből érhető el. A nyilvános csomagtervező helyi mentése továbbra is működik, a felhőmentés külön gombbal kérhető aktivált, belépett fiókban. A felhőben több teljes csomagterv, programjegyzet, ellenőrzőlista és 2–3 úti célos összehasonlítás menthető (legfeljebb 100 rekord/fiók). A mentett elemek újranyithatók, frissíthetők, külön példányként menthetők és törölhetők. Az összehasonlítás a feltételeket és a kiválasztott úti célokat menti, a korábbi partneri jegyárat nem tárolja; újranyitáskor kérésre kell lekérni. Lejárt keresési dátumok esetén új időpont szükséges. A kedvenceket a meglévő travelvia_favorites táblában tároljuk.
Az utazások állapota (tervezés alatt, lefoglalva, befejezve), az indulásig hátralévő napok, az ellenőrzőlista és az öt tényleges kiadási kategória a fiókközpontban kezelhető. Hiányzó tényleges költség nem nulla; teljes eltérést csak akkor számolunk, ha minden tervezett és tényleges tétel ismert. A terv módosítása megőrzi a státuszt és a tényleges kiadásokat, a revíziószám megakadályozza a párhuzamos, elavult módosítás felülírását. A lekérdezések és módosítások mindig az aktuális, ellenőrzött fiók azonosítójával szűrtek. A fiókadatok exportja tartalmazza az új táblát; fióktörléskor az idegen kulcs miatt az új mentések is törlődnek. Ha a migráció nem futott le, az új funkció érthető hibával jelzi a tárhely hiányát; a korábbi helyi tervező működik. Nincs új sitemap bejegyzés, a fiókközpont nem indexelhető. Teszt: `node tests/journeys.cjs`, `node tests/package-planner.cjs`, `npm run build`.

## 2.8.8 – Saját utazási asszisztens
A My TravelVia /fiok/utazasaim felületén minden csomagtervhez saját asszisztens nyílik a /fiok/utazasaim/[id] privát útvonalon. A legközelebbi vagy folyamatban lévő utazás is elérhető a központból. A hat meglévő teendő az indulási dátumhoz (30, 21, 14, 7, 7 és 1 nap) igazított javasolt emlékeztetőt kap, belföldi és külföldi út szerint finomított szöveggel. A dátumok nem jogi vagy szolgáltatói határidők; automatikus e-mail vagy push értesítés nem indul. Lezárt utazásnál nincs indulás előtti késedelmi figyelmeztetés. Az asszisztens ugyanazokat az állapot-, kiadás- és checklistaadatokat módosítja, mint a 2.8.7 utazási központ. Az elavult revízió továbbra sem írhatja felül az újabb mentést.
A teljes keret, becsült terv és rögzített kiadás elkülönül. Költségfigyelmeztetés a 90%-os vagy túllépett keretnél; szállítási költség hiánya esetén a helyi becslés egyértelműen részösszeg. Ismeretlen tényleges kiadás nem nulla. Teljes megtakarítás vagy túllépés a tervezett költséghez képest csak teljes terv és öt megadott tényleges kategória esetén számítható. A befejezett/elmúlt utazás pénzügyi összesítése ugyanitt elérhető. A napi program az egyéni jegyzeteket és az alapjavaslatokat használja, a csomagtervezőben szerkeszthető.
A Nyomtatás / PDF gomb a böngésző nyomtatásából letölthető, A4-en olvasható, mentett adatokból képzett utazási összefoglalót készít (költségtábla, eltérések, checklist és teljes napi program). Mentetlen változások mellett a gomb letiltott; böngészős nyomtatáskor is a mentett állapot kerül a dokumentumba. Nem foglalási igazolás, nyilvános megosztás nem jön létre. A szerver az azonosítót az aktuális, ellenőrzött fiók tulajdonjogával együtt ellenőrzi. Az új oldal dinamikus, nem indexelhető, a fiókoldalakon nem töltjük be a marketing szkriptet.
**Nem szükséges új SQL vagy környezeti változó.** A 2.8.7 már telepített tábláját használjuk. Tesztek: `node tests/journey-assistant.cjs`, `node tests/journeys.cjs`, `node tests/package-planner.cjs`, `npm run build`.

## 2.8.9 – Személyes utazási naptár
A /fiok/naptar privát, nem indexelhető naptár a saját mentett csomagtervekből számolja a többnapos utazási időszakokat, a napi programokat és az asszisztens nyitott teendőinek eredeti javasolt dátumait. Havi navigáció, napi és havi időrendi lista, utazás- és eseménytípus-szűrés, valamint az asszisztenshez visszavezető hivatkozások. Lezárt, elmúlt utak és kész teendők nem generálnak új emlékeztetőket; a korábbi utazási időszakok és programok visszanézhetők. A javasolt dátumok nem hivatalos határidők. 
Az ICS letöltés helyben, a böngészőben készül a már hitelesítetten betöltött saját adatokból. Az export a kiválasztott utazásra és eseménytípusokra vonatkozik; választható a mától kezdődő (a folyamatban lévő utazási időszakot is megtartja), megjelenített havi vagy teljes dátumtartomány. Az egész napos iCalendar eseményeknél az end date kizárólagos (a hazautazás napját is lefedi), a szöveg escape-elt, a UTF-8 sorok legfeljebb 75 bájtosak, CRLF sorvéggel. Stabil eseményazonosító, UTC DTSTAMP, revíziószám. A jövőbeli úti és teendő eseményekhez opcionális 1 nappal korábbi DISPLAY VALARM, és opcionális részletes napi programleírás. Költségek, fiókadatok nem kerülnek az exportba. A fájl egyszeri import, nem szinkron vagy automatikus értesítési szolgáltatás. Az importáló naptár dönti el az emlékeztető kezelését; újbóli importálás duplikációt okozhat. Az exportált programjegyzeteket a felhasználó által választott naptárszolgáltató tárolhatja.
A személyes naptár elérhető a My TravelVia oldalról, az utazási központból és a konkrét utazási asszisztensből. Másik fiók utazásazonosítója nem jelenít meg idegen adatot. **Nincs új SQL és nincs új környezeti változó.** Teszt: `node tests/calendar.cjs`, `node tests/journey-assistant.cjs`, `node tests/journeys.cjs`, `npm run build`.

## 2.9.0 – Foglaláskövető
Telepítés előtt futtasd a `sql/bookings-2.9.0.sql` migrációt a meglévő Neon adatbázison. A Foglalásaim oldal a mentett utazási tervekhez kapcsolódik. Az összegek HUF-ban rögzíthetők, külön a tényleges kiadásoktól. A naptárban megjelennek a rögzített határidők. A partneroldalakon történik a tényleges foglalás és fizetés. A foglalási adatok a fiókexportban is szerepelnek. Teljes build és éles adatbázis-teszt szükséges.

## 2.9.1 – Dokumentumtár
Futtasd előbb a sql/bookings-2.9.0.sql (ha még nem futott), majd a sql/documents-2.9.1.sql fájlt. A dokumentumok Neon bytea mezőben tárolódnak, felhasználói munkamenettel védve. PDF/JPG/PNG, 2 MiB/fájl, 20 fájl/fiók (alkalmazásszintű korlát). A foglalás törlése a dokumentumait is törli. Ne tölts fel útlevelet vagy bankkártyaadatokat. Telepítés után két külön fiókkal ellenőrizd a hozzáférést, feltöltést, megtekintést, letöltést és törlést. A fájlszignatúra ellenőrzése nem vírusvizsgálat.

## 2.9.2 – Utazási emlékeztetők
A 2.9.0 és 2.9.1 migrációk után futtasd a sql/reminders-2.9.2.sql fájlt. A meglévő CRON_SECRET (legalább 32 karakter), BREVO_API_KEY, TRAVELVIA_MAIL_FROM, TRAVELVIA_PUBLIC_URL és TRAVELVIA_DATABASE_URL szükséges. Napi cron 07:00 UTC, a meglévő árfigyelő változatlan. A /fiok/emlekeztetok oldalon opt-in és napló található. Az indulás és szállás jelzése a terv dátumán alapul, nem pontos járat- vagy check-in időn. Az eseményenkénti egyedi kulcs megakadályozza a párhuzamos ismételt küldést; sikertelen vagy bizonytalan küldést nem próbál újra ugyanazon határidőlépcsőben. Maximum 40 levél/futás, 42 másodperces feldolgozási keret; nagyobb forgalomnál sorbaállítás szükséges. A Brevo átvétel nem kézbesítési igazolás. Éles teszt előtt ellenőrizd a migrációkat és a Cron konfigurációt.

## 2.9.3 – Utazási ellenőrzőlista
Futtasd a sql/checklist-2.9.3.sql migrációt a korábbi migrációk után. /fiok/ellenorzolista: utazásonként saját teendők, javasolt sablon, határidő, prioritás, teljesítési arány és külön automatikus foglalási ellenőrzések. A dátumos nyitott teendők megjelennek a naptárban, az engedélyezett napi e-mailben az esedékesség napján és előző nap. A sablon általános; a felhasználó törölheti a nem releváns tételeket. A terv nem tartalmaz megbízható utazási mód mezőt. Az automatikus jelzések nem igazolják a dokumentumok érvényességét. Az SQL migráció és a teljes build éles ellenőrzése szükséges.

## 3.0.0-rc.1 – stabilizálási előkiadás
Biztonsági HTTP fejlécek, érzékeny adatokat nem tartalmazó hibajelzések a foglalás/dokumentum/ellenőrzőlista műveleteknél és a reminder cronban. Nincs új SQL migráció; a korábbi négy migráció szükséges. A sikertelen e-mail automatikus újraküldése nincs bevezetve, mert a szolgáltatói elfogadás bizonytalan kimenetele dupla küldést okozhat. Éles adatbázis, teljes build, mobil, SEO és integrációs teszt szükséges a stable kiadás előtt.

### 3.0.0 RC3
Service page canonical/social metadata and breadcrumbs; private route metadata and admin marketing-script exclusion; keyboard focus and reduced motion. All ten CJS test scripts pass (two legacy scripts now default to their TypeScript source). Full build requires installing dependencies; no new SQL. RC2 ownership migration still required if not applied. Live SEO, accessibility and performance remain unverified.


## 3.0.0 RC4
- Strict calendar-date validation for reminder rules.
- Isolated MIME detection and regression tests for booking, reminder, checklist and document rules.
- 14 test suites passed locally (11 CJS, 3 MJS); flights API suite blocked by missing dependencies/module resolution. Full build and live end-to-end testing pending. No new SQL.

## 3.1.1 RC1
Három tematikus GYIK oldal és központ, FAQPage és BreadcrumbList, abszolút canonical URL-ek, sitemap és llms.txt bővítés, navigációs linkek. Nincs SQL vagy új függőség. A robots.txt meglévő tiltásai változatlanok. Éles build és indexelés külön ellenőrizendő.

## 3.1.2 RC1
A meglévő 50 útikalauz bővítése: országindex, gyors költségösszefoglaló, három indulási hely, GYIK és tervező linkek. A meglévő canonical URL-ek és sitemap változatlanok. Nincs SQL-migráció.

## 3.1.3 RC1
Personal advisor: preferred country, weighted planning fit, opt-in browser profile storage and deletion. Dates are refreshed on reload. No SQL changes.

## 3.2.0 RC1 – Partnerközpont
Az /admin/partners felületen állapotszűrés, jelentkezési dátum, partnerfiók-azonosító, kategória és 30 napos kattintási adatok. A meglévő JSONB tárolás miatt új SQL nem szükséges. A partneri jóváhagyás manuális; nincs automatikus jelentkezés vagy konverziószinkron. Teszt: node tests/partner-center.cjs. Élesítés után admin mentés és visszatöltés ellenőrzése szükséges.

## 3.2.1 RC1
Telepítés előtt futtasd a `sql/clicks-3.2.1.sql` migrációt. A régi napi összesítések megmaradnak. A részletes statisztika csak az új verzió kattintásait tartalmazza. Az azonos űrlaptoken ismételt beküldése 24 órán belül nem számít új kattintásnak; ez nem egyedi látogatómérés. IP-cím és böngészőazonosító nincs tárolva. A Drive nincs integrálva. Admin: /admin/partners/clicks.

## 3.2.2 RC1 – Szálláskeresés
Új /szallas oldal, meglévő szálláslinkek ide vezetnek. Booking és Trip.com jóváhagyott partnerlinkjei a meglévő POST kattintáskövetést használják. A partnerlink változatlan, ezért a keresési adatokat a partneroldalon ismét meg kell adni. Külön nem jutalékos Booking keresés előkitöltéssel. Nincs új SQL. A Drive komponens nincs betöltve a layoutból. Éles ellenőrzés szükséges.

## 3.2.3 RC1
Autóbérlés és programok: /autoberles, /programok. Meglévő jóváhagyott partnerlinkek és kattintáskövetés. Új SQL nincs. A keresési adatokat a partneroldalon ismét meg kell adni.
