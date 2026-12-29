import {listDocuments} from '../../dokumentumok/store';
import {current} from '../../auth';
import {db} from '../../../admin/db';
import {readJourney,type JourneySql} from '../../journey-store';
import {validId} from '../../journey-model';
import type {PlanRecord} from '../../journey-assistant';
import {budapestToday} from '../../../utazasajanlo/prefill';
import {EditorialNav,SiteFooter} from '../../../Editorial';
import SessionGuard from '../../SessionGuard';
import {listBookings} from '../../foglalasok/store';
import type {Booking} from '../../foglalasok/model';
import JourneyAssistant from './JourneyAssistant';

export const dynamic='force-dynamic';
export const metadata={title:'Saját utazási asszisztens | My TravelVia',robots:{index:false,follow:false}};

export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  let bookings:Booking[]=[]; let documents:Awaited<ReturnType<typeof listDocuments>>|null=null;
  let record:PlanRecord|null=null;
  let state:'auth'|'missing'|'unavailable'='missing';
  try{
    const user=await current();
    if(!user)state='auth';
    else if(validId(id)){
      const found=await readJourney(db() as unknown as JourneySql,String(user.id),id);
      if(found?.kind==='plan'){record=found;bookings=(await listBookings(String(user.id)).catch(()=>[])).filter(b=>b.journeyId===id&&b.status!=='cancelled');documents=await listDocuments(String(user.id)).catch(()=>null);}
    }
  }catch{state='unavailable';}
  return <><EditorialNav/><main className="wrap editorial tv-journey-page tv-assistant-page"><SessionGuard/>
    <div className="tv-assistant-screen"><a className="tv-guide-secondary-link" href="/fiok/utazasaim">← Mentett utazásaim</a></div>
    {record&&<section className="planner-card"><h2>Felkészülés az utazásra</h2><a href={"/fiok/ellenorzolista?utazas="+record.id}>Utazási ellenőrzőlista ↗</a></section>}{record&&<section className="planner-card"><h2>Foglalások</h2><p>{bookings.length} aktív foglalás · Ismert foglalási összeg: {bookings.reduce((s,b)=>s+(b.amount??0),0).toLocaleString('hu-HU')} Ft (nem tényleges kiadás)</p>{bookings.filter(b=>b.status!=='paid'&&b.payment&&b.payment<=budapestToday()||b.cancel&&b.cancel<=budapestToday()).map(b=><p key={b.id}>Határidő esedékes vagy elmúlt: {b.provider}</p>)}<a href="/fiok/foglalasok">Foglalások kezelése ↗</a>{documents!==null&&bookings.filter(b=>!documents?.some(d=>d.booking_id===b.id)).map(b=><p key={b.id}>Nincs csatolt dokumentum: {b.provider} · <a href={"/fiok/dokumentumok?booking="+b.id}>Hozzáadás</a></p>)}<p><a href="/fiok/dokumentumok">Dokumentumtár ↗</a></p></section>}{record?<JourneyAssistant key={record.id} initial={record} today={budapestToday()}/>:<section className="planner-card tv-assistant-error"><h1>{state==='auth'?'Belépés szükséges':state==='unavailable'?'Az utazás most nem tölthető be':'Az utazási terv nem érhető el'}</h1><p>{state==='auth'?'Az utazási asszisztens a belépett, aktivált My TravelVia fiókod saját mentéseihez érhető el.':state==='unavailable'?'Próbáld újra később, vagy térj vissza a mentett utazásokhoz.':'A terv nem található a fiókodban. Válassz egy mentett utazást.'}</p><a className="tv-guide-main-link" href={state==='auth'?'/fiok':'/fiok/utazasaim'}>{state==='auth'?'Belépés / regisztráció':'Mentett utazásaim'}</a></section>}
  </main><SiteFooter/></>;
}
