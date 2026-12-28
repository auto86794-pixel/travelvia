import {authorized} from '../auth';
import {redirect} from 'next/navigation';
import {metrics,statistics} from './data';
export const dynamic='force-dynamic';
export const metadata={title:'TravelVia – Statisztika',robots:{index:false,follow:false}};
export default async function Page(){if(!await authorized())redirect('/admin');const values=await statistics();return <main className="tv-admin"><header><h1>Statisztikai vezérlőpult</h1><a href="/admin">Vissza az adminhoz</a></header><p>Élő adatbázis-összesítés · személyes adatok nélkül.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:16}}>{metrics.map(([key,label],i)=><section key={key}><p>{label}</p><h2>{values[i]===null?'Nem elérhető':Number(values[i]).toLocaleString('hu-HU')}</h2></section>)}</div>{values.some(v=>v===null)&&<p role="alert">Egyes adatok nem elérhetők. Ellenőrizd az adatbázist és a szükséges SQL-bővítéseket.</p>}<p>A repülőjegy API-kérések nem egyedi látogatók vagy sikeres foglalások. A számlálás a 2.6.3 verziótól indul.</p><p><a href="/api/admin/statistics">CSV export</a> · <a href="/admin/analytics">Partneri jutalékok</a></p></main>}
