# TravelVia 1.2

Node 22.18+ vagy 24. A helyi indításhoz npm ci, majd npm run dev. Ellenőrzéshez npm run build és node tests/check.mjs. A teszt mintaválaszokkal fut.
A ZIP tartalmát a projekt gyökerébe másold. A meglévő .git és .env.local maradjon meg.

## Vercel
A két meglévő Drive változó maradjon. A Production környezetben add hozzá Sensitive változóként a TRAVELPAYOUTS_API_TOKEN értékét. Csak frissen generált tokent használj. A kód nem igényel publikus API-kulcsot. A beállítás után új telepítés kell.
A Drive hozzájárulás alapján töltődik be. A külső sütik törlése és az adatvédelmi tájékoztató külön ellenőrzést igényel.

## Ellenőrzés
Budapest, üres úti cél, rugalmas dátum, 1 felnőtt, magas keret. Próbáld ki az egyirányú és az oda-vissza lehetőséget is.
Az Aviasales legfeljebb 250 gyorsítótárazott tételéből legfeljebb 12 látszik, csak igazolt HUF esetén. A szűrés a létszámmal szorzott becsült árat használja. Az üres találati lista nem bizonyítja, hogy nincs járat.
A keresési link a partnerazonosítót marker paraméterként tartalmazza. A kattintás jóváírását külön ellenőrizd a Travelpayouts Reports felületén. A Drive átírhat külső linkeket. A szállás és az útiterv külső keresőt használ.
Az API dokumentációja https://support.travelpayouts.com/hc/en-us/articles/203956163-Aviasales-Data-API
