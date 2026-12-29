'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,CalendarDays,Compass,MapPin,PlaneTakeoff,Search,Wallet} from 'lucide-react';
import {hotelLink} from '../partner';
import {comparisonCost} from '../fiok/comparison';
import {addDays,budapestToday} from './prefill';
import {airports,days,publicStyles,initialDraft,defaultDraft,parseDraft,recommendPublic,selectRecommendations,flightParameters,flightSearchUrl,plannerUrl,pickFare,budgetStatus,type Draft,type AdvisorProfile,type AdvisorRow,type BudgetFilter,type AdvisorSort,type BudgetStatus,type FareQuote} from './recommend';

const money=(n:number)=>Math.round(n).toLocaleString('hu-HU')+' Ft';
const range=(low:number,high:number)=>money(low)+' – '+money(high);
const statusText=(status:BudgetStatus)=>status==='within'?'A felső becslés is beleférhet':status==='possible'?'Csak az alsó becslés férhet bele':'A becsült minimum is keret felett';
const dateLabel=(date:string)=>new Intl.DateTimeFormat('hu-HU',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));

function FlightQuote({p,row}:{p:AdvisorProfile;row:AdvisorRow}){
  const params=flightParameters(p,row.d.slug);
  const [quote,setQuote]=useState<FareQuote|null>(null);
  const [status,setStatus]=useState<'idle'|'busy'|'empty'|'error'|'ok'>('idle');
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>{const c=controller.current;controller.current=null;c?.abort();},[]);
  if(!params)return <p className="tv-advisor-small">Ehhez az úti célhoz ebben az ajánlóban nincs városi repülőjegyár-lekérés. Az útikalauz és az utazástervező használható.</p>;
  async function search(){
    if(!params||status==='busy')return;
    controller.current?.abort();
    const c=new AbortController();
    controller.current=c;
    setQuote(null);setStatus('busy');
    const timer=setTimeout(()=>c.abort(),15000);
    try{
      const response=await fetch('/api/flights?'+params.toString(),{signal:c.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const f=pickFare(await response.json(),p,row.d.slug);
      if(controller.current!==c)return;
      setQuote(f);setStatus(f?'ok':'empty');
    }catch{if(controller.current===c)setStatus('error');}
    finally{clearTimeout(timer);}
  }
  const combined=quote?comparisonCost(row.low,row.high,quote.price,p.budget):null;
  return <div className="tv-advisor-flight">
    {quote&&combined?<div role="status" className="tv-advisor-quote">
      <small>Korábban talált retúrjegyár · {p.people} fő</small><strong>{money(quote.price)}</strong>
      <small>Helyi költséggel és ezzel a jegyárral együtt</small><b>{range(combined.low,combined.high)}</b>
      <span className={'tv-advisor-badge tv-advisor-'+budgetStatus(combined.low,combined.high,p.budget)}>{statusText(budgetStatus(combined.low,combined.high,p.budget))}</span>
      <small>A korábbi jegyár nem foglalási garancia. A tervezett tartalék helyett ezt a jegyárat számoltuk be, nem mindkettőt.</small>
      <a className="tv-guide-secondary-link" href={quote.link} target="_blank" rel="sponsored noopener noreferrer">Jegyár ellenőrzése a partnernél <ArrowUpRight size={14}/></a>
    </div>:<><button className="tv-advisor-ticket-button" type="button" disabled={status==='busy'} onClick={search}><PlaneTakeoff size={17}/>{status==='busy'?'Jegyár keresése…':'Retúrjegyár lekérése'}</button>
      {status==='empty'&&<small role="status">Erre az útvonalra és időpontra most nincs megjeleníthető korábbi ár. Próbálj más dátumot.</small>}
      {status==='error'&&<small role="status">A jegyár most nem érhető el. A helyi becslés továbbra is használható.</small>}
    </>}
  </div>;
}

function ResultCard({p,row}:{p:AdvisorProfile;row:AdvisorRow}){
  const d=row.d,flightUrl=flightSearchUrl(p,row),duration=days(p);
  const remaining=row.planned.remaining;
  return <article className="tv-advisor-card" data-slug={d.slug} data-status={row.status}>
    <a className="tv-advisor-card-photo" href={'/uticelok/'+d.slug} aria-label={d.name+' útikalauza'}>
      {d.photo==='wing'?<div className="tv-guide-placeholder"><MapPin size={34} aria-hidden="true"/><span>{d.country}</span></div>:<img src={'/photos/'+d.photo+'.webp'} loading="lazy" decoding="async" alt={d.photo==='italy'?'Olaszországi utazási illusztráció':d.name+' – utazási illusztráció'} width={640} height={360}/>}
      <span className="tv-guide-category">{d.category}</span>
    </a>
    <div className="tv-advisor-card-body">
      <small>{d.country}</small><h3><a href={'/uticelok/'+d.slug}>{d.name}</a></h3>
      <p className="tv-advisor-sights">{d.sights.slice(0,2).join(' · ')}</p>
      <div className="tv-advisor-tags">
        {p.style!=='Bármilyen'&&<span className={row.styleMatch?'tv-advisor-positive':'tv-advisor-neutral'}>{row.styleMatch?'Stílushoz illeszkedik':'Más utazási stílus'}</span>}
        <span className={row.matchedDays===duration?'tv-advisor-positive':'tv-advisor-neutral'}>{row.matchedDays===duration?'Ajánlott időszak':row.matchedDays>0?'Részben ajánlott időszak':'Ajánlott időszakon kívül'}</span>
      </div>
      <p className="tv-advisor-season"><CalendarDays size={15}/> {d.season}</p>
      <div className="tv-advisor-price">
        <small>Helyi költség · {p.people} fő · {duration} nap</small>
        <strong>{range(row.low,row.high)}</strong>
        {p.reserve!==null&&<div className="tv-advisor-reserve"><small>Utazási tartalékkal együtt</small><b>{range(row.planned.low,row.planned.high)}</b></div>}
        <span className={'tv-advisor-badge tv-advisor-'+row.status}>{statusText(row.status)}</span>
        <small>{remaining>=0?'A felső becslés után marad: ':'A felső becslés túllépése: '} <b>{money(Math.abs(remaining))}</b>{p.reserve===null?' (utazás nélkül)':' (tartalékkal)'}</small>
      </div>
      <FlightQuote p={p} row={row}/>
      <div className="tv-advisor-card-actions">
        <a className="tv-guide-main-link" href={'/uticelok/'+d.slug}>Útikalauz <ArrowUpRight size={16}/></a>
        <a className="tv-guide-secondary-link" href={hotelLink(d.name,p.people,p.start,p.end)} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés <ArrowUpRight size={14}/></a>
        {flightUrl&&<a className="tv-guide-secondary-link" href={flightUrl}>Járatkereső ↗</a>}
        <a className="tv-guide-secondary-link" href={plannerUrl(p,d.slug)}>Útiterv ↗</a>
      </div>
    </div>
  </article>;
}

export default function Advisor(){
  const [today,setToday]=useState('');
  const [draft,setDraft]=useState<Draft>(initialDraft);
  const [result,setResult]=useState<{p:AdvisorProfile;rows:AdvisorRow[];id:number}|null>(null);
  const [error,setError]=useState('');
  const [filter,setFilter]=useState<BudgetFilter>('all'),[sort,setSort]=useState<AdvisorSort>('recommended'),[styleOnly,setStyleOnly]=useState(false),[limit,setLimit]=useState(6);
  const count=useRef(0),resultHeading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const date=budapestToday();setToday(date);
    const preference=new URLSearchParams(window.location.search).get('style');
    setDraft(old=>({...defaultDraft(date),...old,start:old.start||addDays(date,30),end:old.end||addDays(date,34),style:preference&&publicStyles.includes(preference)?preference:old.style}));
  },[]);
  useEffect(()=>{if(result){resultHeading.current?.focus({preventScroll:true});resultHeading.current?.scrollIntoView({block:'start',behavior:'smooth'});}},[result]);
  function update<K extends keyof Draft>(key:K,value:Draft[K]){
    setDraft(old=>({...old,[key]:value}));setResult(null);setError('');
  }
  function submit(e:React.FormEvent){
    e.preventDefault();setError('');
    const now=budapestToday();setToday(now);
    const p=parseDraft(draft,now);
    if(!p){setResult(null);setError('Ellenőrizd a dátumokat (2–30 nap, legfeljebb egy évre előre), az 1–6 fős létszámot, a keretet és az utazási tartalékot.');return;}
    setFilter('all');setSort('recommended');setStyleOnly(false);setLimit(6);
    setResult({p,rows:recommendPublic(p),id:++count.current});
  }
  const maxDate=today?addDays(today,365):undefined;
  const rows=result?selectRecommendations(result.rows,filter,sort,styleOnly):[];
  return <>
    <form className="tv-advisor-form" id="ajanlo-form" onSubmit={submit}>
      <div className="tv-advisor-form-title"><Compass size={25} aria-hidden="true"/><h2>Az utazási feltételeid</h2></div>
      <div className="tv-advisor-fields">
        <label>Indulási repülőtér<select aria-label="Indulási repülőtér" value={draft.origin} onChange={e=>update('origin',e.target.value)}>{Object.entries(airports).map(([code,name])=><option key={code} value={code}>{name} ({code})</option>)}</select></label>
        <label>Indulás dátuma<input aria-label="Indulás dátuma" required type="date" min={today||undefined} max={maxDate} value={draft.start} onChange={e=>update('start',e.target.value)}/></label>
        <label>Hazautazás dátuma<input aria-label="Hazautazás dátuma" required type="date" min={draft.start||today||undefined} max={maxDate} value={draft.end} onChange={e=>update('end',e.target.value)}/></label>
        <label>Utazók száma<select aria-label="Utazók száma" value={draft.people} onChange={e=>update('people',e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} fő</option>)}</select></label>
        <label>Teljes keret (Ft / összes utazó)<input aria-label="Teljes keret" required type="number" min={10000} max={20000000} step={1} value={draft.budget} onChange={e=>update('budget',e.target.value)}/></label>
        <label>Utazási stílus<select aria-label="Utazási stílus" value={draft.style} onChange={e=>update('style',e.target.value)}>{publicStyles.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Utazási tartalék (Ft / összes utazó)<input aria-label="Utazási tartalék" type="number" min={0} max={20000000} step={1} placeholder="Opcionális, pl. 80000" value={draft.reserve} onChange={e=>update('reserve',e.target.value)}/></label>
        <label>Tervezési árfolyam (Ft/EUR)<input aria-label="Tervezési árfolyam" type="number" min={200} max={800} step={1} required value={draft.rate} onChange={e=>update('rate',e.target.value)}/></label>
      </div>
      <div className="tv-advisor-form-note"><Wallet size={19} aria-hidden="true"/><p>A helyi költség szállást, étkezést és helyi közlekedést tartalmaz. Az oda-vissza utazás árát add meg tartalékként, ha már van elképzelésed. Üres tartaléknál csak a helyi költséget vetjük össze a teljes kerettel. A 400 Ft/EUR induló árfolyam szerkeszthető tervezési feltételezés, nem élő árfolyam.</p></div>
      <div className="tv-advisor-form-bottom"><button className="tv-advisor-submit" type="submit" disabled={!today}><Search size={20}/> Úti célok ajánlása</button><button className="tv-advisor-reset" type="button" onClick={()=>{const now=budapestToday();setToday(now);setDraft(defaultDraft(now));setResult(null);setError('');}}>Alapbeállítások visszaállítása</button></div>
      {error&&<p role="alert" className="tv-advisor-error">{error}</p>}
    </form>
    {result?<section className="tv-advisor-results" aria-labelledby="advisor-result-title">
      <div className="tv-advisor-results-heading"><div><h2 id="advisor-result-title" ref={resultHeading} tabIndex={-1}>Neked ajánljuk</h2><p>{airports[result.p.origin]} · {dateLabel(result.p.start)} – {dateLabel(result.p.end)} · {days(result.p)} nap / {days(result.p)-1} éj · {result.p.people} fő · {result.p.style}</p></div><div className="tv-advisor-total"><small>Teljes csoportkeret</small><strong>{money(result.p.budget)}</strong></div></div>
      <p className="tv-advisor-small">{result.p.reserve===null?'Az alábbi keretmutatók kizárólag a helyi költségbecslésre vonatkoznak; a repülőjegy vagy egyéb oda-vissza utazás ára még nincs benne.':'A keretmutatók a helyi becsléshez hozzáadott '+money(result.p.reserve)+' utazási tartalékkal számolnak. Ez nem igazolt jegyár.'} Az ajánlási sorrend a keret, a választott stílus és az ajánlott utazási időszak alapján készül. Az indulási hely kizárja saját városát, és a járatkeresést tölti ki; nem igazol elérhető járatot.</p>
      <div className="tv-advisor-summary" aria-label="Keret szerinti összesítés">
        <div><small>Felső becslés is beleférhet</small><strong>{result.rows.filter(x=>x.status==='within').length}</strong></div>
        <div><small>Csak alsó becslés férhet bele</small><strong>{result.rows.filter(x=>x.status==='possible').length}</strong></div>
        <div><small>Becsült minimum keret felett</small><strong>{result.rows.filter(x=>x.status==='over').length}</strong></div>
      </div>
      <div className="tv-advisor-filters">
        <label>Szűrés keret szerint<select aria-label="Szűrés keret szerint" value={filter} onChange={e=>{setFilter(e.target.value as BudgetFilter);setLimit(6);}}><option value="all">Minden úti cél</option><option value="possible">Legalább az alsó becslés beleférhet</option><option value="within">A felső becslés is beleférhet</option></select></label>
        <label>Rendezés<select aria-label="Rendezés" value={sort} onChange={e=>{setSort(e.target.value as AdvisorSort);setLimit(6);}}><option value="recommended">Ajánlott sorrend</option><option value="cheap">Legalacsonyabb becslés</option><option value="headroom">Legnagyobb fennmaradó keret</option></select></label>
        <label className="tv-advisor-checkbox"><input type="checkbox" checked={styleOnly} disabled={result.p.style==='Bármilyen'} onChange={e=>{setStyleOnly(e.target.checked);setLimit(6);}}/> Csak a kiválasztott stílus</label>
      </div>
      <p className="tv-advisor-result-count" role="status">{rows.length} találat · {Math.min(limit,rows.length)} megjelenítve</p>
      {rows.length?<div className="tv-advisor-card-grid">{rows.slice(0,limit).map(row=><ResultCard key={result.id+'-'+row.d.slug} p={result.p} row={row}/>)}</div>:<div className="tv-empty-guides"><h3>Nincs találat a kiválasztott szűrőkkel.</h3><p>A felső és alsó költségbecslés eltérhet. Próbálj más szűrést, keretet vagy időtartamot.</p><button className="tv-guide-main-link" onClick={()=>{setFilter('all');setStyleOnly(false);setLimit(6);}}>Minden úti cél megjelenítése</button></div>}
      {rows.length>limit&&<div className="tv-advisor-more"><button type="button" className="tv-guide-main-link" onClick={()=>setLimit(n=>n+6)}>További úti célok ({rows.length-limit}) ↓</button></div>}
      <p className="tv-advisor-small">A költségek tájékoztató jellegűek, nem garantált ajánlatok. A partneri jegyárakat a külön lekérés mutatja, és nem módosítja az alap rangsort. A szálláskereső a megadott utazókat felnőttként kezeli; a végleges árakat, a gyermekárakat, a poggyászt és a szabad helyeket ellenőrizd a foglalási oldalon. <a href="/tajekoztato/partner">Partneri tájékoztató.</a></p>
    </section>:<section className="tv-advisor-ready"><Compass size={24}/><div><h3>Készen állsz a keresésre?</h3><p>Add meg a feltételeidet. Az ajánló kiszámolja a teljes csoportra vonatkozó helyi költségsávot, és megmutatja a megfelelő úti célokat.</p></div></section>}
  </>;
}
