import {authorized} from '../auth';
import {redirect} from 'next/navigation';
import {db} from '../db';
import {metrics,statistics} from '../statistics/data';
import {partnerList,activePartner} from '../../marketplace-server';
import sitemap from '../../sitemap';
import destinations from '../../destinations.json';
export const dynamic='force-dynamic';
export const metadata={title:'TravelVia Control Center',robots:{index:false,follow:false}};
export default async function Page(){
 if(!await authorized())redirect('/admin');
 const checks=await Promise.all([
  (async()=>{try{await db()`SELECT 1`;return true}catch{return false}})(),
  (async()=>{try{await db()`SELECT 1 FROM travelvia_admin_content LIMIT 1`;return true}catch{return false}})(),
  (async()=>{try{await db()`SELECT 1 FROM travelvia_click_dimensions LIMIT 1`;return true}catch{return false}})()
 ]);
 const values=await statistics().catch(()=>metrics.map(()=>null));
 const partners=checks[1]?await Promise.all(partnerList.map(p=>activePartner(p.id))):null;
 const paths=sitemap();
 const config=[['Repülőjegy API',!!process.env.TRAVELPAYOUTS_API_TOKEN?.trim()],['Brevo API',!!process.env.BREVO_API_KEY?.trim()],['E-mail feladó',!!process.env.TRAVELVIA_MAIL_FROM?.trim()],['Ütemezett feladatok', (process.env.CRON_SECRET?.length||0)>=32]] as const;
 return <main className="tv-admin"><header><h1>TravelVia Control Center</h1><a href="/admin/control">Frissítés</a></header><p>3.3.0 RC1 · Ellenőrzés: {new Date().toLocaleString('hu-HU',{timeZone:'Europe/Budapest'})}</p><section><h2>Rendszerállapot</h2>{['Neon kapcsolat','Admin tartalomtábla','Kattintási dimenziók'].map((label,i)=><p key={label}>{label}: <strong>{checks[i]?'Elérhető':'Hiba vagy hiányzó konfiguráció'}</strong></p>)}{config.map(([label,ok])=><p key={label}>{label}: <strong>{ok?'Konfigurálva':'Hiányzik'}</strong> · élő szolgáltatásteszt nélkül</p>)}<a href="/admin/mail">E-mail küldési diagnosztika</a></section><section><h2>Üzemeltetési összefoglaló</h2><p>{checks.every(Boolean)?'Az ellenőrzött adatbázis-kapcsolatok elérhetők.':'Adatbázis-ellenőrzés szükséges.'}</p><p>{config.filter(([,ok])=>!ok).length} hiányzó szolgáltatásbeállítás · {values.filter(v=>v===null).length} nem elérhető mutató.</p><p>Aktív partnerbeállítások: {partners?`${partners.filter(Boolean).length} / ${partnerList.length}`:'Nem ellenőrizhető'} (nem külső partneri jóváhagyási teszt).</p><div className="tv-partner-stats">{metrics.map(([key,label],i)=><div key={key}><strong>{values[i]===null?'—':Number(values[i]).toLocaleString('hu-HU')}</strong><span>{label}</span></div>)}</div></section><section><h2>SEO és GEO</h2><p>{paths.length} generált sitemap URL · {destinations.length} úti cél</p><p><a href="/sitemap.xml">Sitemap</a> · <a href="/robots.txt">Robots</a> · <a href="/gyik">GYIK</a> · <a href="https://search.google.com/search-console">Search Console</a></p><p>A generált URL-ek száma nem igazolja az indexelést vagy a keresőbeli helyezést.</p></section></main>;
}
