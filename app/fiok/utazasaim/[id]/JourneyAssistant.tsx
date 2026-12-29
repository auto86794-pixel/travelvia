'use client';
import {useEffect,useState} from 'react';
import {ArrowUpRight,CalendarDays,Check,CheckCircle2,ClipboardCheck,Clock3,Info,MapPin,Printer,Save,TriangleAlert,Wallet} from 'lucide-react';
import {dailyPlan,destination,maxAmount,originNames,packages,transportLabel} from '../../../utazastervezo/model';
import {dateLabel,money} from '../../../utazasajanlo/display';
import {countdown,expenseParts,journeyMessage,statuses,type Actual,type JourneyStatus} from '../../journey-model';
import {buildAssistant,budgetWatch,phaseLabels,validActualDraft,type PlanRecord,type TaskState} from '../../journey-assistant';
import {saveJourneyMeta} from '../../journey-actions';

const taskLabels:Record<TaskState,string>={done:'Kész',overdue:'Javasolt időpont elmúlt',today:'Ma javasolt',upcoming:'Esedékes',unmarked:'Nem jelölt'};
const amount=(n:number|null|undefined)=>n===null||n===undefined?'Nincs megadva':money(n);
const remaining=(n:number|null)=>n===null?'Nem számítható':n<0?'Túllépés: '+money(-n):n===0?'Nincs maradék':'Marad: '+money(n);
const difference=(n:number|null)=>n===null?'Nem számítható':n<0?'Túllépés: '+money(-n):n===0?'Megegyezik':'Kevesebb: '+money(n);
const photos=new Set(['rome','athens','barcelona','dubai','istanbul','italy','london','paris','santorini','wing']);

function Report({record,today}:{record:PlanRecord;today:string}){
  const p=record.payload,d=destination(p.slug),a=buildAssistant(p,record.status,record.actual,today),b=a.budget!;
  return <article className="tv-assistant-report" aria-label="Nyomtatható utazási összefoglaló">
    <div className="tv-report-header"><div><strong>TravelVia</strong><small>My TravelVia · Mentett utazási összefoglaló</small></div><small>Összesítés dátuma: {dateLabel(today)}</small></div>
    <h1>{d.name} – utazási összefoglaló</h1>
    <div className="tv-report-meta"><span>{d.country} · {dateLabel(p.start)} – {dateLabel(p.end)}</span><span>{p.people} fő · {a.length?.days} nap / {a.length?.nights} éj · {packages.find(x=>x.id===p.level)?.name}</span><span>Állapot: {statuses[record.status]}{p.origin?' · Indulás: '+(originNames[p.origin]??p.origin):''}</span></div>
    <h2>Költségösszesítő</h2>
    <div className="tv-report-totals"><div><small>Teljes keret</small><strong>{amount(b.budget)}</strong></div><div><small>{b.plannedComplete?'Becsült teljes költség':'Helyi becslés (utazás nélkül)'}</small><strong>{money(b.plannedBasis)}</strong></div><div><small>Rögzített tényleges kiadás ({b.known}/5)</small><strong>{b.known?money(b.spent):'Nincs megadva'}</strong></div></div>
    <table className="tv-report-table"><thead><tr><th>Tétel</th><th>Tervezett</th><th>Tényleges</th><th>Tényleges − terv</th></tr></thead><tbody>{b.lines.map(l=><tr key={l.id}><th scope="row">{l.name}</th><td>{amount(l.planned)}</td><td>{amount(l.actual)}</td><td>{l.difference===null?'—':l.difference===0?'0 Ft':(l.difference>0?'−':'+')+money(Math.abs(l.difference))}</td></tr>)}</tbody></table>
    <div className="tv-report-summary"><p>Tervezett keretállapot: <strong>{remaining(b.plannedRemaining)}</strong>{!b.plannedComplete?' (csak helyi becslésből)':''}</p><p>Rögzített kiadások alapján: <strong>{remaining(b.recordedRemaining)}</strong>{!b.complete?' (részadat)':''}</p><p>Teljes eltérés a becsült tervhez képest: <strong>{difference(b.difference)}</strong></p><p>Utazási költség forrása: {transportLabel(p.transportSource)}. Kalkulált árfolyam: {p.rate} Ft/EUR.</p><p>{b.complete?'Mind az öt tényleges kategória megadva.':'Az összes tényleges kiadás még nem ismert. Az üres tétel nem 0 Ft.'} A tervezett költségek becslések, nem garantált árak.</p></div>
    <h2>Utazási ellenőrzőlista ({a.done}/{a.total})</h2>
    <ul className="tv-report-tasks">{a.reminders.map(t=><li key={t.task}><span>{t.state==='done'?'☑':'☐'} {t.task}</span><span>{t.state==='done'?'Kész':t.state==='unmarked'?'Nem jelölt':'Javasolt: '+dateLabel(t.due)}</span></li>)}</ul>
    <h2>Napi programterv</h2>
    {a.days.map(day=><section className="tv-report-day" key={day.date}><h3>{day.day}. nap · {dateLabel(day.date)}</h3><p>{day.text||'Nincs megadott program.'}</p></section>)}
    <p className="tv-report-foot">Saját, mentett TravelVia-terv. Nem menetjegy, foglalási visszaigazolás vagy utazási csomag. A tényleges foglalási adatokat és az aktuális feltételeket a szolgáltatónál ellenőrizd.</p>
  </article>;
}

export default function JourneyAssistant({initial,today}:{initial:PlanRecord;today:string}){
  const [record,setRecord]=useState(initial),[status,setStatus]=useState(initial.status),[actual,setActual]=useState<Actual>(initial.actual),[checked,setChecked]=useState(initial.payload.checked);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(false);
  const p=record.payload,d=destination(p.slug);
  const valid=validActualDraft(actual);
  const dirty=status!==record.status||expenseParts.some(t=>actual[t.id]!==record.actual[t.id])||checked.length!==p.checked.length||checked.some(t=>!p.checked.includes(t));
  const livePlan={...p,checked};
  const a=buildAssistant(livePlan,status,valid?actual:record.actual,today),b=a.budget!;
  const completed=a.phase==='completed'||a.phase==='returned';
  const dirtyOrBusy=dirty||busy;
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  function change(){setMessage('');setError(false);}
  async function save(){
    if(!valid||!dirty||busy)return;
    setBusy(true);setMessage('');setError(false);
    try{
      const result=await saveJourneyMeta(record.id,record.revision,status,actual,checked);
      if(result.ok===true&&result.record.kind==='plan'){
        const r=result.record;setRecord(r);setStatus(r.status);setActual(r.actual);setChecked(r.payload.checked);setMessage('Az utazási adatok mentve a felhőbe.');
      }else{setError(true);setMessage(result.ok===false?journeyMessage(result.reason):'A mentés nem sikerült.');}
    }catch{setError(true);setMessage('A mentés nem sikerült. A változások ezen az oldalon maradtak.');}
    finally{setBusy(false);}
  }
  const image=photos.has(d.photo)?d.photo:'wing';
  return <>
    <div className="tv-assistant-screen">
      <section className="tv-assistant-hero" style={{backgroundImage:`linear-gradient(95deg,#103c43fa 6%,#103c43e0 53%,#103c4366 100%),url('/photos/${image}.webp')`}}>
        <div><p className="tv-assistant-eyebrow"><MapPin size={16}/> {d.country} · Saját utazási asszisztens</p><h1>{d.name}</h1><p className="tv-assistant-trip"><CalendarDays size={17}/> {dateLabel(p.start)} – {dateLabel(p.end)} · {p.people} fő · {a.length?.nights} éj</p><div className="tv-assistant-hero-badges"><span>{phaseLabels[a.phase]}</span><span>{packages.find(x=>x.id===p.level)?.name} csomag</span></div></div>
        <div className="tv-assistant-hero-actions"><a className="tv-guide-main-link" href={'/utazastervezo?saved='+record.id}>Terv szerkesztése <ArrowUpRight size={16}/></a><button type="button" className="tv-assistant-print" disabled={dirtyOrBusy} onClick={()=>window.print()}><Printer size={17}/> Nyomtatás / PDF</button><a className="tv-assistant-print" href={'/fiok/naptar?utazas='+record.id}><CalendarDays size={17}/> Naptár / ICS</a></div>
      </section>
      <div className="tv-assistant-key-stats"><div><small>Utazási időszak</small><strong>{countdown(p,status,today)}</strong><span>{a.length?.days} nap / {a.length?.nights} éj</span></div><div><small>Előkészületek</small><strong>{a.done}/{a.total} kész</strong><span>{completed?'Mentett ellenőrzőlista':a.urgent?a.urgent+' teendő javasolt időpontja elérkezett':'Nincs elérkezett, nyitott teendő'}</span><progress aria-label="Előkészületek készültsége" value={a.done} max={a.total}/></div><div><small>{b.plannedComplete?'Becsült teljes költség':'Helyi becslés (utazás nélkül)'}</small><strong>{money(b.plannedBasis)}</strong><span>{b.budget===null?'Keret nincs megadva':money(b.budget)+' keret'}</span></div><div><small>Rögzített tényleges kiadás</small><strong>{b.known?money(b.spent):'Nincs adat'}</strong><span>{b.known}/5 kategória megadva</span></div></div>
      <div className="tv-assistant-state"><label>Utazási állapot<select aria-label="Utazási állapot" value={status} disabled={busy} onChange={e=>{setStatus(e.target.value as JourneyStatus);change();}}>{Object.entries(statuses).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>{a.phase==='returned'&&<p><Info size={17}/> Az utazási dátumok elmúltak. Ha az út véget ért, állítsd be a Befejezve állapotot és rögzítsd a végleges kiadásokat.</p>}{a.phase==='completed'&&<p><CheckCircle2 size={17}/> Az utazás befejezettként van megjelölve. A pénzügyi összesítést és a programokat továbbra is eléred.</p>}</div>
      <div className="tv-assistant-workspace">
        <section className="tv-assistant-panel" aria-labelledby="tv-assistant-tasks"><h2 id="tv-assistant-tasks"><ClipboardCheck size={23}/> {completed?'Utazási ellenőrzőlista':'Indulás előtti teendők'}</h2><p className="tv-assistant-muted">{completed?'A mentett ellenőrzőlista állapota.':'Az indulási dátumhoz igazodó, javasolt emlékeztetők; nem hivatalos határidők.'}</p>
          <div className="tv-assistant-task-list">{a.reminders.map(t=><label key={t.task} className={'tv-assistant-task tv-task-'+t.state}><input type="checkbox" checked={t.state==='done'} disabled={busy} onChange={e=>{setChecked(old=>e.target.checked?[...old,t.task]:old.filter(x=>x!==t.task));change();}}/><div><strong>{t.task}</strong><p>{t.description}</p><div className="tv-assistant-task-meta"><span className={'tv-task-label tv-task-label-'+t.state}>{t.state==='done'?<Check size={13}/>:t.state==='today'||t.state==='overdue'?<Clock3 size={13}/>:null}{taskLabels[t.state]}</span>{!completed&&t.state!=='done'&&<small>Javasolt: {dateLabel(t.due)}</small>}</div></div></label>)}</div>
        </section>
        <section className="tv-assistant-panel" aria-labelledby="tv-assistant-budget"><h2 id="tv-assistant-budget"><Wallet size={23}/> {completed?'Utazás utáni pénzügyi összesítő':'Költségkeret és kiadások'}</h2>
          <div className="tv-assistant-budget-overview"><div><small>Teljes keret</small><strong>{amount(b.budget)}</strong></div><div><small>{b.plannedComplete?'Becsült keretmaradék':'Helyi becslés alapján'}</small><strong className={b.plannedRemaining!==null&&b.plannedRemaining<0?'tv-assistant-over':''}>{remaining(b.plannedRemaining)}</strong></div><div><small>Rögzített kiadás alapján{!b.complete?' (részadat)':''}</small><strong className={b.recordedRemaining!==null&&b.recordedRemaining<0?'tv-assistant-over':''}>{remaining(b.recordedRemaining)}</strong></div></div>
          {b.recordedRatio!==null&&<div className="tv-assistant-bar"><div><span>Rögzített keretfelhasználás</span><strong>{Math.round(b.recordedRatio*100).toLocaleString('hu-HU')}%</strong></div><progress className={b.recordedRatio>=.9?'tv-progress-warn':''} value={Math.min(1,b.recordedRatio)} max={1} aria-label="Rögzített keretfelhasználás"/></div>}
          <div className="tv-assistant-notices" aria-live="polite">{!valid?<p className="tv-assistant-notice tv-notice-warning"><TriangleAlert size={18}/> A kiadás legyen egész, nem negatív forintösszeg (legfeljebb {money(maxAmount)}), vagy maradjon üres. A fenti összesítés a legutóbbi mentést mutatja.</p>:a.notices.map(n=><p className={'tv-assistant-notice tv-notice-'+n.kind} key={n.text}>{n.kind==='warning'?<TriangleAlert size={17}/>:n.kind==='success'?<CheckCircle2 size={17}/>:<Info size={17}/>}<span>{n.text}</span></p>)}</div>
          <div className="tv-assistant-expenses"><div className="tv-assistant-expense-heading"><span>Kategória</span><span>Tervezett</span><span>Tényleges (Ft)</span></div>{b.lines.map(l=><div className="tv-assistant-expense-row" key={l.id}><label htmlFor={'actual-'+l.id}>{l.name}</label><span>{amount(l.planned)}</span><input id={'actual-'+l.id} aria-label={l.name+' tényleges kiadás'} type="number" min={0} max={maxAmount} step={1} placeholder="Nincs adat" value={actual[l.id]??''} disabled={busy} onChange={e=>{setActual(old=>({...old,[l.id]:e.target.value===''?null:Number(e.target.value)}));change();}}/></div>)}</div>
          <div className="tv-assistant-expense-total"><div><small>Rögzített kiadás összesen ({b.known}/5)</small><strong>{b.known?money(b.spent):'Nincs megadva'}</strong></div><div><small>Teljes eltérés a tervhez képest</small><strong className={b.difference!==null&&b.difference<0?'tv-assistant-over':''}>{difference(b.difference)}</strong></div></div>
          <p className="tv-assistant-muted">Az üres mező ismeretlen, a 0 Ft valóban nulla kiadás. A teljes eltérés csak ismert teljes terv és öt megadott tényleges kategória esetén számítható.</p>
        </section>
      </div>
      <div className="tv-assistant-save"><div><strong>{dirty?'Mentetlen változások':'Felhőben mentett utazási adatok'}</strong><p>{dirty?'Mentsd a teendőket, az állapotot és a kiadásokat. A PDF a mentett adatokat tartalmazza.':'A nyomtatás a legutóbbi mentett állapotot tartalmazza.'}</p>{message&&<p role="status" className={error?'tv-assistant-over':'tv-assistant-saved'}>{message}</p>}</div><button type="button" className="tv-advisor-submit" disabled={!dirty||busy||!valid} onClick={save}><Save size={17}/> {busy?'Mentés…':'Változások mentése'}</button></div>
      <section className="tv-assistant-panel tv-assistant-itinerary"><div className="tv-assistant-section-heading"><div><h2><CalendarDays size={23}/> Napi programok</h2><p className="tv-assistant-muted">A mentett egyéni programterv és az alapjavaslatok időrendben.</p></div><a className="tv-guide-secondary-link" href={'/utazastervezo?saved='+record.id}>Programterv szerkesztése ↗</a></div><div className="tv-assistant-days">{dailyPlan(p).map(day=><article key={day.date}><div><strong>{day.day}. nap</strong><small>{dateLabel(day.date)}</small></div><p>{day.text||'Nincs megadott program.'}</p></article>)}</div></section>
      <p className="tv-assistant-muted tv-assistant-bottom-note">A költségek tájékoztató becslések és saját rögzített adatok. Ez a felület nem indít foglalást, nem küld automatikus értesítést. A PDF-hez a nyomtatási ablakban válaszd a Mentés PDF-ként lehetőséget.</p>
    </div>
    <Report record={record} today={today}/>
  </>;
}
