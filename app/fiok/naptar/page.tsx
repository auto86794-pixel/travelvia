import {listTasks} from '../ellenorzolista/store';
import type {Task} from '../ellenorzolista/model';
import {current} from '../auth';
import {db} from '../../admin/db';
import {listJourneys,type JourneySql} from '../journey-store';
import {validId} from '../journey-model';
import type {PlanRecord} from '../journey-assistant';
import {budapestToday} from '../../utazasajanlo/prefill';
import {EditorialNav,SiteFooter} from '../../Editorial';
import SessionGuard from '../SessionGuard';
import {listBookings} from '../foglalasok/store';
import type {Booking} from '../foglalasok/model';
import JourneyCalendar from './JourneyCalendar';

export const dynamic='force-dynamic';
export const metadata={title:'Saját utazási naptár | My TravelVia',robots:{index:false,follow:false}};

export default async function Page({searchParams}:{searchParams:Promise<{utazas?:string|string[]}>}){
 const params=await searchParams;
 let tasks:Task[]=[];let bookings:Booking[]=[];let records:PlanRecord[]=[],state:'ok'|'auth'|'unavailable'='auth';
 try{
  const user=await current();
  if(user){
   records=(await listJourneys(db() as unknown as JourneySql,String(user.id))).filter((r):r is PlanRecord=>r.kind==='plan');state='ok';bookings=await listBookings(String(user.id)).catch(()=>[]);tasks=await listTasks(String(user.id)).catch(()=>[]);
  }
 }catch{state='unavailable';}
 const wanted=typeof params.utazas==='string'&&validId(params.utazas)?params.utazas:null;
 const selected=wanted&&records.some(r=>r.id===wanted)?wanted:'all';
 const missing=typeof params.utazas==='string'&&selected==='all';
 return <><EditorialNav/><main className="wrap editorial tv-journey-page tv-calendar-page"><p><a className="tv-guide-main-link" href="/fiok/foglalasok">Foglalásaim ↗</a></p><SessionGuard/><a className="tv-guide-secondary-link" href="/fiok/utazasaim">← Mentett utazásaim</a>
  <section className="tv-journey-hero tv-calendar-hero"><div><h1>Utazási naptár</h1><p>Saját utazási időpontjaid, napi programjaid és nyitott teendőid.</p></div><div className="tv-calendar-hero-actions"><a className="tv-advisor-submit" href="/utazastervezo?new=1">+ Új utazási terv</a>{state==='ok'&&records.length>0&&<a className="tv-guide-main-link" href="#naptar-export">Naptárexport ↓</a>}</div></section>
  {state==='ok'?<JourneyCalendar tasks={tasks} bookings={bookings} records={records} today={budapestToday()} initial={selected} missing={missing}/>:<section className="planner-card tv-assistant-error"><h2>{state==='auth'?'Belépés szükséges':'A naptár most nem érhető el'}</h2><p>{state==='auth'?'A naptár csak a belépett, aktivált My TravelVia fiókod saját mentéseit jeleníti meg.':'Próbáld újra később, vagy térj vissza a mentett utazásokhoz.'}</p><a className="tv-guide-main-link" href={state==='auth'?'/fiok':'/fiok/utazasaim'}>{state==='auth'?'Belépés / regisztráció':'Mentett utazásaim'}</a></section>}
 </main><SiteFooter/></>;
}
