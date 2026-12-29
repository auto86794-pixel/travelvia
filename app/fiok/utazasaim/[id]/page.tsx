import {current} from '../../auth';
import {db} from '../../../admin/db';
import {readJourney,type JourneySql} from '../../journey-store';
import {validId} from '../../journey-model';
import type {PlanRecord} from '../../journey-assistant';
import {budapestToday} from '../../../utazasajanlo/prefill';
import {EditorialNav,SiteFooter} from '../../../Editorial';
import SessionGuard from '../../SessionGuard';
import JourneyAssistant from './JourneyAssistant';

export const dynamic='force-dynamic';
export const metadata={title:'Saját utazási asszisztens | My TravelVia',robots:{index:false,follow:false}};

export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  let record:PlanRecord|null=null;
  let state:'auth'|'missing'|'unavailable'='missing';
  try{
    const user=await current();
    if(!user)state='auth';
    else if(validId(id)){
      const found=await readJourney(db() as unknown as JourneySql,String(user.id),id);
      if(found?.kind==='plan')record=found;
    }
  }catch{state='unavailable';}
  return <><EditorialNav/><main className="wrap editorial tv-journey-page tv-assistant-page"><SessionGuard/>
    <div className="tv-assistant-screen"><a className="tv-guide-secondary-link" href="/fiok/utazasaim">← Mentett utazásaim</a></div>
    {record?<JourneyAssistant key={record.id} initial={record} today={budapestToday()}/>:<section className="planner-card tv-assistant-error"><h1>{state==='auth'?'Belépés szükséges':state==='unavailable'?'Az utazás most nem tölthető be':'Az utazási terv nem érhető el'}</h1><p>{state==='auth'?'Az utazási asszisztens a belépett, aktivált My TravelVia fiókod saját mentéseihez érhető el.':state==='unavailable'?'Próbáld újra később, vagy térj vissza a mentett utazásokhoz.':'A terv nem található a fiókodban. Válassz egy mentett utazást.'}</p><a className="tv-guide-main-link" href={state==='auth'?'/fiok':'/fiok/utazasaim'}>{state==='auth'?'Belépés / regisztráció':'Mentett utazásaim'}</a></section>}
  </main><SiteFooter/></>;
}
