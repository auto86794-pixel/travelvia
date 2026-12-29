'use client';
import {useMemo,useState} from 'react';
import {ArrowUpRight,CalendarDays,ChevronLeft,ChevronRight,Clock3,Download,Info,MapPin,Plane,ClipboardCheck} from 'lucide-react';
import {destination} from '../../utazastervezo/model';
import {dateLabel} from '../../utazasajanlo/display';
import {nextActiveJourney,type PlanRecord} from '../journey-assistant';
import {calendarAgenda,calendarEvents,calendarKinds,calendarLabels,eventsForScope,eventsOnDate,filterCalendar,monthCells,shiftMonth,validCalendarDate,type CalendarEvent,type CalendarKind,type CalendarScope} from '../calendar-model';
import {types,type Booking} from '../foglalasok/model';
import {buildIcs} from '../calendar-ics';

const week=['H','K','Sze','Cs','P','Szo','V'];
const monthLabel=(month:string)=>new Intl.DateTimeFormat('hu-HU',{year:'numeric',month:'long',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
const initialMonth=(records:PlanRecord[],id:string,today:string)=>{
 const trip=records.find(r=>r.id===id);
 return trip&&validCalendarDate(trip.payload.start)&&(today<trip.payload.start||today>trip.payload.end)?trip.payload.start.slice(0,7):today.slice(0,7);
};
const range=(e:CalendarEvent)=>e.start===e.end?dateLabel(e.start):dateLabel(e.start)+' – '+dateLabel(e.end);
function KindIcon({kind}:{kind:CalendarKind}){return kind==='trip'?<Plane size={16}/>:kind==='task'?<ClipboardCheck size={16}/>:<MapPin size={16}/>;}
function AgendaItem({event}:{event:CalendarEvent}){
 return <article className={'tv-calendar-agenda-item tv-cal-'+event.kind}><span className="tv-calendar-agenda-icon"><KindIcon kind={event.kind}/></span><div><div className="tv-calendar-agenda-meta"><span>{calendarLabels[event.kind]}</span>{event.overdue&&<span className="tv-calendar-overdue">Javasolt időpont elmúlt</span>}{event.completed&&<span>Befejezett út</span>}</div><h3>{event.title}</h3>{event.kind==='trip'&&<p>{range(event)}</p>}{event.kind==='program'?<details><summary>Program részletei</summary><p>{event.description}</p></details>:<p>{event.description}</p>}<a href={'/fiok/utazasaim/'+event.journeyId} className="tv-guide-secondary-link">Utazási asszisztens <ArrowUpRight size={13}/></a></div></article>;
}

export default function JourneyCalendar({tasks=[],bookings=[],records,today,initial,missing}:{tasks?:import('../ellenorzolista/model').Task[];bookings?:Booking[];records:PlanRecord[];today:string;initial:string;missing:boolean}){
 const [tripId,setTripId]=useState(initial),[month,setMonth]=useState(()=>initialMonth(records,initial,today)),[selected,setSelected]=useState<string|null>(null);
 const [kinds,setKinds]=useState<CalendarKind[]>([...calendarKinds]),[scope,setScope]=useState<CalendarScope>(initial==='all'?'upcoming':'all');
 const [alarms,setAlarms]=useState(true),[notes,setNotes]=useState(true),[message,setMessage]=useState(''),[limit,setLimit]=useState(35);
 const allEvents=useMemo(()=>[...calendarEvents(records,today),...tasks.filter(t=>!t.done&&validCalendarDate(t.due)&&records.some(r=>r.id===t.journeyId&&r.status!=='completed')).map((t):CalendarEvent=>({uid:'travelvia-checklist-'+t.id+'@travelvia.invalid',journeyId:t.journeyId,kind:'task',title:t.title,description:'Saját ellenőrzőlista',start:t.due,end:t.due,location:'',revision:1,overdue:t.due<today,alarmEligible:t.due>today,completed:false})),...bookings.filter(b=>b.status!=='cancelled'&&records.some(r=>r.id===b.journeyId)).flatMap(b=>[[b.status==='paid'?'':b.payment,'Fizetési határidő'],[b.cancel,'Lemondási határidő']].filter(([date])=>date&&validCalendarDate(date)).map(([date,label],i):CalendarEvent=>({uid:'travelvia-booking-'+b.id+'-'+label+'@travelvia.invalid',journeyId:b.journeyId,kind:'task',title:types[b.kind]+' – '+label,description:'Saját rögzítésű foglalási határidő: '+b.provider,start:date,end:date,location:'',revision:1,overdue:date<today,alarmEligible:date>today,completed:false})))].sort((a,b)=>a.start.localeCompare(b.start)),[records,today,bookings,tasks]);
 const events=useMemo(()=>filterCalendar(allEvents,tripId,kinds),[allEvents,tripId,kinds]);
 const relevant=useMemo(()=>filterCalendar(allEvents,tripId,[...calendarKinds]),[allEvents,tripId]);
 const agenda=useMemo(()=>calendarAgenda(events,month,selected),[events,month,selected]);
 const dates=useMemo(()=>monthCells(month).map(date=>({date,events:date?eventsOnDate(events,date):[]})),[month,events]);
 const exportEvents=useMemo(()=>eventsForScope(events,scope,month,today),[events,scope,month,today]);
 const next=nextActiveJourney(records.filter(r=>tripId==='all'||r.id===tripId),today);
 const overdue=relevant.filter(e=>e.kind==='task'&&e.overdue);
 const nextReminder=relevant.find(e=>e.kind==='task'&&e.start>=today);
 const trip=records.find(r=>r.id===tripId);
 function navigate(m:string){setMonth(m);setSelected(null);setLimit(35);setMessage('');}
 function selectTrip(id:string){setTripId(id);setScope(id==='all'?'upcoming':'all');navigate(initialMonth(records,id,today));}
 function toggleKind(kind:CalendarKind,enabled:boolean){setKinds(old=>enabled?[...old,kind]:old.filter(k=>k!==kind));setLimit(35);setMessage('');}
 function selectDay(date:string){if(date===selected){setSelected(null);}else{setMonth(date.slice(0,7));setSelected(date);}setLimit(35);setMessage('');}
 function download(){
  if(!exportEvents.length)return;
  try{
   const data=buildIcs(exportEvents,{includeAlarms:alarms,includeProgramNotes:notes});
   const url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='TravelVia-naptar'+(scope==='month'?'-'+month:'')+'.ics';
   document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   setMessage(exportEvents.length+' esemény exportálása elindult.');
  }catch{setMessage('A naptárfájlt nem sikerült létrehozni. Próbáld újra.');}
 }
 if(!records.length)return <section className="planner-card tv-calendar-empty"><CalendarDays size={35}/><h2>Még nincs mentett utazási terved</h2><p>A saját naptárad automatikusan megjeleníti a My TravelVia fiókodba mentett csomagterveket.</p><a className="tv-guide-main-link" href="/utazastervezo?new=1">Utazás megtervezése ↗</a></section>;
 return <>
  {missing&&<p className="tv-calendar-info"><Info size={17}/> A kiválasztott terv nem érhető el ebben a fiókban; a saját utazásaid láthatók.</p>}
  <div className="tv-calendar-overview">
   <div><small>Következő vagy folyamatban lévő út</small>{next?<><strong>{destination(next.payload.slug).name}</strong><p>{dateLabel(next.payload.start)} – {dateLabel(next.payload.end)}</p><a className="tv-guide-secondary-link" href={'/fiok/utazasaim/'+next.id}>Asszisztens ↗</a></>:<><strong>Nincs közelgő út</strong><p>A korábbi mentések visszanézhetők.</p></>}</div>
   <div><small>Időszerű nyitott teendők</small><strong>{overdue.length+(relevant.filter(e=>e.kind==='task'&&e.start===today).length)} teendő</strong>{overdue.length?<p className="tv-calendar-overdue">{overdue.length} javasolt időpont már elmúlt.</p>:<p>Nincs elmúlt javasolt időpont.</p>}{overdue.length>0&&<a className="tv-guide-secondary-link" href={'/fiok/utazasaim/'+overdue[0].journeyId}>Ellenőrzőlista ↗</a>}</div>
   <div><small>Következő javasolt emlékeztető</small>{nextReminder?<><strong>{destination(records.find(r=>r.id===nextReminder.journeyId)!.payload.slug).name} · {dateLabel(nextReminder.start)}</strong><p>{nextReminder.title.split(' – ').slice(1).join(' – ')}</p><a className="tv-guide-secondary-link" href={'/fiok/utazasaim/'+nextReminder.journeyId}>Teendő megnyitása ↗</a></>:<><strong>Nincs közelgő teendő</strong><p>A kész vagy lezárt teendők nem kerülnek ide.</p></>}</div>
  </div>
  <section className="tv-calendar-filters" aria-label="Naptár szűrői"><label className="tv-calendar-journey-select">Utazás <select value={tripId} onChange={e=>selectTrip(e.target.value)} aria-label="Utazás szűrése"><option value="all">Minden mentett utazás</option>{records.slice().sort((a,b)=>a.payload.start.localeCompare(b.payload.start)).map(r=><option key={r.id} value={r.id}>{destination(r.payload.slug).name} · {dateLabel(r.payload.start)}{r.status==='completed'?' (befejezett)':''}</option>)}</select></label><div className="tv-calendar-kind-filters" role="group" aria-label="Eseménytípusok">{calendarKinds.map(kind=><label key={kind} className={'tv-cal-'+kind}><input type="checkbox" checked={kinds.includes(kind)} onChange={e=>toggleKind(kind,e.target.checked)}/><span className="tv-calendar-dot"/>{calendarLabels[kind]}</label>)}</div></section>
  <div className="tv-calendar-grid">
   <section className="tv-calendar-panel" aria-label="Havi naptár"><div className="tv-calendar-toolbar"><h2>{monthLabel(month)}</h2><div><button type="button" className="tv-calendar-icon-button" onClick={()=>navigate(shiftMonth(month,-1))} disabled={month==='0001-01'} aria-label="Előző hónap"><ChevronLeft size={21}/></button><button type="button" className="tv-calendar-today" onClick={()=>navigate(today.slice(0,7))}>Ma</button><button type="button" className="tv-calendar-icon-button" onClick={()=>navigate(shiftMonth(month,1))} disabled={month==='9999-12'} aria-label="Következő hónap"><ChevronRight size={21}/></button></div></div>
    <div className="tv-calendar-weekdays">{week.map(w=><span key={w}>{w}</span>)}</div>
    <div className="tv-calendar-month">{dates.map(({date,events:dayEvents},index)=>date?<button key={date} type="button" data-date={date} aria-label={dateLabel(date)+', '+dayEvents.length+' esemény'} aria-pressed={selected===date} aria-current={date===today?'date':undefined} onClick={()=>selectDay(date)} className={'tv-calendar-day'+(date.slice(0,7)!==month?' tv-calendar-outside':'')+(date===today?' tv-calendar-current':'')+(selected===date?' tv-calendar-selected':'')}><span className="tv-calendar-day-number">{Number(date.slice(8))}{dayEvents.length>0&&<small>{dayEvents.length}</small>}</span><span className="tv-calendar-day-events">{dayEvents.slice(0,2).map(event=><span className={'tv-calendar-event-chip tv-cal-'+event.kind} key={event.uid}><span className="tv-calendar-dot"/><span>{event.kind==='trip'?event.location.split(',')[0]:event.kind==='task'?'Teendő':event.title.split(' – ').slice(1).join(' – ')}</span></span>)}{dayEvents.length>2&&<span className="tv-calendar-more">+{dayEvents.length-2}</span>}</span><span className="tv-calendar-mobile-dots">{calendarKinds.filter(kind=>dayEvents.some(e=>e.kind===kind)).map(kind=><span className={'tv-cal-'+kind} key={kind}><span className="tv-calendar-dot"/></span>)}</span></button>:<span className="tv-calendar-day tv-calendar-outside" key={'empty-'+index}/>)}</div>
    <p className="tv-calendar-help">Válassz napot a részletekhez. A többnapos utazások minden érintett napon látszanak.</p>
   </section>
   <section className="tv-calendar-panel tv-calendar-agenda" aria-label="Időrendi események"><div className="tv-calendar-toolbar"><h2>{selected?dateLabel(selected):'A hónap eseményei'}</h2>{selected&&<button type="button" className="tv-calendar-today" onClick={()=>{setSelected(null);setLimit(35);}}>Teljes hónap</button>}</div><p className="tv-calendar-help" aria-live="polite">{agenda.length} esemény · {trip?destination(trip.payload.slug).name:'Minden mentett utazás'}</p>
    {agenda.length? <div className="tv-calendar-agenda-list">{agenda.slice(0,limit).map(({date,event},i)=><div key={date+event.uid}>{(i===0||agenda[i-1].date!==date)&&<h4 className="tv-calendar-agenda-date">{dateLabel(date)}</h4>}<AgendaItem event={event}/></div>)}{agenda.length>limit&&<button className="tv-guide-main-link" type="button" onClick={()=>setLimit(n=>n+35)}>További események ({agenda.length-limit})</button>}</div>:<div className="tv-calendar-agenda-empty"><CalendarDays size={28}/><strong>Nincs esemény</strong><p>{kinds.length?'Válassz másik napot, hónapot vagy utazást.':'Kapcsolj be legalább egy eseménytípust.'}</p></div>}
   </section>
  </div>
  <section className="tv-calendar-panel tv-calendar-export" id="naptar-export" aria-labelledby="tv-calendar-export-title"><div className="tv-calendar-export-heading"><div><h2 id="tv-calendar-export-title"><Download size={23}/> Naptárexport (.ics)</h2><p className="tv-calendar-help">A fenti utazás- és eseménytípus-szűrők érvényesek az exportra is.</p></div><div className="tv-calendar-export-count"><strong>{exportEvents.length}</strong><small>exportálható esemény</small></div></div>
   <div className="tv-calendar-export-controls"><label>Export időszaka<select aria-label="Export időszaka" value={scope} onChange={e=>{setScope(e.target.value as CalendarScope);setMessage('');}}><option value="upcoming">Mától (folyamatban lévő is)</option><option value="month">Megjelenített hónap</option><option value="all">Minden mentett dátum</option></select></label><div className="tv-calendar-export-checks"><label><input type="checkbox" checked={alarms} onChange={e=>{setAlarms(e.target.checked);setMessage('');}}/> Emlékeztető 1 nappal előtte (jövőbeli utak és teendők)</label><label><input type="checkbox" checked={notes} onChange={e=>{setNotes(e.target.checked);setMessage('');}}/> Napi programok részletes szövegével</label></div><button className="tv-advisor-submit" type="button" disabled={!exportEvents.length} onClick={download}><Download size={17}/> ICS letöltése</button></div>
   <p role="status" className="tv-calendar-help">{message}</p>
   <p className="tv-calendar-info"><Info size={18}/><span>A fájl egyszeri, egész napos eseményeket tartalmaz, nem élő szinkronizálást. A külső naptárban az emlékeztetők működése az importáló alkalmazástól függ; az újraimportálás ismétlődést okozhat. Az elmúlt teendők a teljes időszak vagy a megjelenített hónap exportjában szerepelhetnek. A fájl utazási adatokat és, ha bejelölted, személyes programjegyzeteket tartalmazhat.</span></p>
   <details className="tv-calendar-import-help"><summary>Importálás külső naptárba</summary><div><p><strong>Google Naptár:</strong> számítógépen a Beállítások → Importálás és exportálás menüben válaszd ki az ICS-fájlt. <a href="https://support.google.com/calendar/answer/37118?hl=hu" target="_blank" rel="noopener noreferrer">Útmutató ↗</a></p><p><strong>Outlook:</strong> a naptár importálási vagy naptár hozzáadása funkciójában töltsd fel a fájlt. <a href="https://support.microsoft.com/en-us/outlook/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web" target="_blank" rel="noopener noreferrer">Útmutató ↗</a></p><p><strong>Apple Naptár:</strong> Macen a Fájl → Importálás menüben válaszd ki a letöltött fájlt. <a href="https://support.apple.com/en-ie/guide/calendar/-icl1023/mac" target="_blank" rel="noopener noreferrer">Útmutató ↗</a></p></div></details>
  </section>
  <p className="tv-calendar-help tv-calendar-footer-note"><Clock3 size={15}/> A teendők javasolt tervezési dátumok; a TravelVia nem küld automatikus értesítést. Az utazási adatokat az utazási asszisztensben módosíthatod.</p>
 </>;
}
