import {current} from '../auth';
import {db} from '../../admin/db';
import {listJourneys,type JourneySql} from '../journey-store';
import JourneyCenter from './JourneyCenter';
import SessionGuard from '../SessionGuard';
import {budapestToday} from '../../utazasajanlo/prefill';
import {EditorialNav,SiteFooter} from '../../Editorial';
export const dynamic='force-dynamic';
export const metadata={title:'Mentett utazásaim | My TravelVia',robots:{index:false,follow:false}};
export default async function Page(){
 let u:Awaited<ReturnType<typeof current>>=null,authError=false;
 try{u=await current();}catch{authError=true;}
 let records:Awaited<ReturnType<typeof listJourneys>>=[],favorites:string[]=[],available=false;
 if(u){try{const sql=db();records=await listJourneys(sql as unknown as JourneySql,String(u.id));available=true;}catch{}try{const rows=await db()`SELECT slug FROM travelvia_favorites WHERE user_id=${u.id} ORDER BY slug`;favorites=rows.map(r=>String(r.slug));}catch{}}
 return <><EditorialNav/><main className="wrap editorial tv-journey-page"><p><a className="tv-guide-main-link" href="/fiok/foglalasok">Foglalásaim ↗</a></p><SessionGuard/><a className="tv-guide-secondary-link" href="/fiok">← My TravelVia fiók</a><section className="tv-journey-hero"><div><h1>Mentett utazásaim</h1><p>Utazási terveid, összehasonlításaid, asszisztensed és költségeid egy helyen.</p></div><div className="tv-calendar-hero-actions"><a className="tv-advisor-submit" href="/utazastervezo?new=1">+ Új utazási terv</a>{u&&<a className="tv-guide-main-link" href="/fiok/naptar">Utazási naptár ↗</a>}</div></section>{!u?<section className="planner-card"><h2>{authError?'A fiók most nem érhető el':'Lépj be a saját utazásaidhoz'}</h2><p>A mentett utazásokat csak a saját, aktivált My TravelVia fiókodban érheted el.</p><a className="tv-guide-main-link" href="/fiok">Belépés / regisztráció</a></section>:<JourneyCenter records={records} favorites={favorites} available={available} today={budapestToday()}/>}</main><SiteFooter/></>;
}
