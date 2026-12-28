# TravelVia 1.4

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

## 1.4 – Útiterv, szállás és admin
A korábbi környezeti változók megmaradnak. A TravelVia Neon projektben a sql/stays.sql szerinti tábla már létezik. Másik telepítésnél a schema.sql után futtasd a stays.sql fájlt is.
A Vercel Production környezetében a TRAVELVIA_ADMIN_KEY változó Sensitive típusú legyen. Használj jelszókezelővel generált egyedi, legalább 32 karakteres véletlen alfanumerikus értéket. Az értéket csak a jelszókezelőben és a Vercelben tárold. A kód minimum 20 karaktert vár. Beállítás nélkül az admin zárva marad. A változó hozzáadása után új telepítés szükséges.
Az /admin útvonalhoz egy közös kezelőkulcs tartozik, nincs felhasználókezelés. Csak saját használatra javasolt. A kulcsot az oldal memóriában tartja kilépésig vagy újratöltésig. A marketingkomponens az adminoldalon nem indul el.
A szállás rögzítéséhez add meg a járat célvárosának IATA-kódját (például IST), a pontos időszakot, a létszámot és az összes éjszaka teljes árát minden vendégre együtt. Kizárólag nyilvános HTTPS linket adj meg. A piszkozat a Közzététel után jelenik meg, az Elrejtés visszavonja. Az oldalt frissítsd a változások megjelenítéséhez. Az adatbázisban manuálisan karbantartott díjak változhatnak. A publikus lista legfeljebb 1000, az adminlista 500 sort kér le.
Útiterv módban a város, érkezés, távozás, felnőttek és szűrők alapján a legolcsóbb egyező szállás kerül a járat mellé. A kalkuláció a járatok indulási napjait használja. Éjszakai járatnál külön ellenőrizd a tényleges bejelentkezést. Saját becslés esetén éjszakánként a teljes társaság díját add meg. A csillag vagy ellátás kiválasztása kizárja a saját becslést. Egyéb költség az egész útra vonatkozik. A két foglalás külön történik. A Booking.com keresőlinkhez nincs igazolt jutalék vagy automatikus szállásár.
Teszt: node tests/stays.mjs
