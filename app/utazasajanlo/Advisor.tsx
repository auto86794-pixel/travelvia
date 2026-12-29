'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,CalendarDays,Check,Compass,GitCompareArrows,MapPin,PlaneTakeoff,Search,Wallet} from 'lucide-react';
import {hotelLink} from '../partner';
import {comparisonCost} from '../fiok/comparison';
import {addDays,budapestToday} from './prefill';
import {airports,days,preferredCountries,publicStyles,initialDraft,defaultDraft,parseDraft,recommendPublic,selectRecommendations,flightParameters,flightSearchUrl,plannerUrl,budgetStatus,type Draft,type AdvisorProfile,type AdvisorRow,type BudgetFilter,type AdvisorSort} from './recommend';

import {money,range,statusText,dateLabel} from './display';
import Comparison,{ComparisonToolbar} from './Comparison';
import {comparedRows,idleFare,toggleComparison,type FareState} from './compare';
import {useFareQuotes} from './useFareQuotes';
import type {RefObject} from 'react';
import CloudSave,{type CloudRef} from '../fiok/CloudSave';
import FavoriteButton from '../fiok/FavoriteButton';
import {loadJourney} from '../fiok/journey-actions';
import {draftFromComparison,journeyMessage} from '../fiok/journey-model';
import {validateAdvisor} from './recommend';

function FlightQuote({p,row,state,search}:{p:AdvisorProfile;row:AdvisorRow;state:FareState;search:()=>void}){
  const {quote,status}=state;
  if(!flightParameters(p,row.d.slug))return <p className="tv-advisor-small">Ehhez az úti célhoz ebben az ajánlóban nincs városi repülőjegyár-lekérés. Az útikalauz és az utazástervező használható.</p>;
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

function ResultCard({p,row,state,search,selected,disabled,onSelect}:{p:AdvisorProfile;row:AdvisorRow;state:FareState;search:()=>void;selected:boolean;disabled:boolean;onSelect:()=>void}){
  const d=row.d,flightUrl=flightSearchUrl(p,row),duration=days(p);
  const remaining=row.planned.remaining;
  return <article className="tv-advisor-card" data-slug={d.slug} data-status={row.status} data-selected={selected}>
    <a className="tv-advisor-card-photo" href={'/uticelok/'+d.slug} aria-label={d.name+' útikalauza'}>
      {d.photo==='wing'?<div className="tv-guide-placeholder"><MapPin size={34} aria-hidden="true"/><span>{d.country}</span></div>:<img src={'/photos/'+d.photo+'.webp'} loading="lazy" decoding="async" alt={d.photo==='italy'?'Olaszországi utazási illusztráció':d.name+' – utazási illusztráció'} width={640} height={360}/>}
      <span className="tv-guide-category">{d.category}</span>
    </a>
    <div className="tv-advisor-card-body">
      <small>{d.country}</small><h3><a href={'/uticelok/'+d.slug}>{d.name}</a></h3>
      <div className="tv-advisor-fit"><strong>{row.fit}% tervezési egyezés</strong><progress max={100} value={row.fit} aria-label="Tervezési egyezés"/><small>Keret 50%, stílus 25%, szezon 15%, ország 10%. Nem foglalási valószínűség.</small>{p.preferredCountry&&<small>{row.countryMatch?"Kedvelt ország":"Más ország"}</small>}</div><p className="tv-advisor-sights">{d.sights.slice(0,2).join(' · ')}</p>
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
      <button type="button" className="tv-compare-select" aria-label={d.name+' összehasonlítása'} aria-pressed={selected} disabled={disabled} onClick={onSelect}>{selected?<Check size={18} aria-hidden="true"/>:<GitCompareArrows size={18} aria-hidden="true"/>}{selected?'Kiválasztva':disabled?'3 úti cél kiválasztva':'Összehasonlítom'}</button>
      <FlightQuote p={p} row={row} state={state} search={search}/>
      <FavoriteButton key={d.slug} slug={d.slug}/>
      <div className="tv-advisor-card-actions">
        <a className="tv-guide-main-link" href={'/uticelok/'+d.slug}>Útikalauz <ArrowUpRight size={16}/></a>
        <a className="tv-guide-secondary-link" href={hotelLink(d.name,p.people,p.start,p.end)} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés <ArrowUpRight size={14}/></a>
        {flightUrl&&<a className="tv-guide-secondary-link" href={flightUrl}>Járatkereső ↗</a>}
        <a className="tv-guide-secondary-link" href={plannerUrl(p,d.slug,state.quote)}>Útiterv és csomag ↗</a>
      </div>
    </div>
  </article>;
}

export default function Advisor(){
  const [today,setToday]=useState('');
  const [draft,setDraft]=useState<Draft>(initialDraft);
  const [result,setResult]=useState<{p:AdvisorProfile;rows:AdvisorRow[];id:number;selected?:string[];cloud?:CloudRef}|null>(null);
  const [error,setError]=useState(''),[loading,setLoading]=useState(false),[cloudMessage,setCloudMessage]=useState('');
  const count=useRef(0),resultHeading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const date=budapestToday();setToday(date);
    const q=new URLSearchParams(window.location.search);const id=q.get('saved');
    if(id){let cancelled=false;setLoading(true);void loadJourney(id).then(r=>{if(cancelled)return;if(r.ok===true&&r.record.kind==='comparison'){const {profile,slugs}=r.record.payload;setDraft(draftFromComparison(profile));if(validateAdvisor(profile,date)){setResult({p:profile,rows:recommendPublic(profile),id:++count.current,selected:slugs,cloud:{id:r.record.id,revision:r.record.revision}});setCloudMessage('Mentett összehasonlítás betöltve. A jegyárakat kérésre frissítheted.');}else setCloudMessage('A mentett összehasonlítás dátumai már nem kereshetők. Módosítsd a dátumokat, majd készíts új összehasonlítást.');}else{setCloudMessage(r.ok===true?'A mentett elem nem összehasonlítás.':journeyMessage(r.reason));setDraft(defaultDraft(date));}}).catch(()=>{if(!cancelled){setCloudMessage('A mentett összehasonlítás nem tölthető be.');setDraft(defaultDraft(date));}}).finally(()=>{if(!cancelled)setLoading(false);});return ()=>{cancelled=true;};}
    const preference=q.get('style');
    let saved:Partial<Draft>={};try{const raw=JSON.parse(localStorage.getItem("travelvia-advisor-profile-v1")||"null");if(raw&&typeof raw=== "object"){for(const k of ["origin","people","budget","rate","style","reserve","preferredCountry"] as const){if(typeof raw[k]==="string")saved[k]=raw[k];}}}catch{}
    setDraft(old=>({...defaultDraft(date),...old,...saved,start:old.start||addDays(date,30),end:old.end||addDays(date,34),style:preference&&publicStyles.includes(preference)?preference:(saved.style||old.style)}));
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
    setResult({p,rows:recommendPublic(p),id:++count.current});
  }
  const maxDate=today?addDays(today,365):undefined;
  if(loading)return <p role="status">Mentett összehasonlítás betöltése…</p>;
  return <>
    {cloudMessage&&<p className="tv-package-import" role="status">{cloudMessage} <a href="/fiok/utazasaim">Mentett utazásaim ↗</a></p>}
    <form className="tv-advisor-form" id="ajanlo-form" onSubmit={submit}>
      <div className="tv-advisor-form-title"><Compass size={25} aria-hidden="true"/><h2>Az utazási feltételeid</h2></div>
      <div className="tv-advisor-fields">
        <label>Indulási repülőtér<select aria-label="Indulási repülőtér" value={draft.origin} onChange={e=>update('origin',e.target.value)}>{Object.entries(airports).map(([code,name])=><option key={code} value={code}>{name} ({code})</option>)}</select></label>
        <label>Indulás dátuma<input aria-label="Indulás dátuma" required type="date" min={today||undefined} max={maxDate} value={draft.start} onChange={e=>update('start',e.target.value)}/></label>
        <label>Hazautazás dátuma<input aria-label="Hazautazás dátuma" required type="date" min={draft.start||today||undefined} max={maxDate} value={draft.end} onChange={e=>update('end',e.target.value)}/></label>
        <label>Utazók száma<select aria-label="Utazók száma" value={draft.people} onChange={e=>update('people',e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} fő</option>)}</select></label>
        <label>Teljes keret (Ft / összes utazó)<input aria-label="Teljes keret" required type="number" min={10000} max={20000000} step={1} value={draft.budget} onChange={e=>update('budget',e.target.value)}/></label>
        <label>Utazási stílus<select aria-label="Utazási stílus" value={draft.style} onChange={e=>update('style',e.target.value)}>{publicStyles.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Kedvelt ország<select value={draft.preferredCountry||""} onChange={e=>update("preferredCountry",e.target.value)}><option value="">Bármely ország</option>{preferredCountries.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Utazási tartalék (Ft / összes utazó)<input aria-label="Utazási tartalék" type="number" min={0} max={20000000} step={1} placeholder="Opcionális, pl. 80000" value={draft.reserve} onChange={e=>update('reserve',e.target.value)}/></label>
        <label>Tervezési árfolyam (Ft/EUR)<input aria-label="Tervezési árfolyam" type="number" min={200} max={800} step={1} required value={draft.rate} onChange={e=>update('rate',e.target.value)}/></label>
      </div>
      <div className="tv-advisor-form-note"><Wallet size={19} aria-hidden="true"/><p>A helyi költség szállást, étkezést és helyi közlekedést tartalmaz. Az oda-vissza utazás árát add meg tartalékként, ha már van elképzelésed. Üres tartaléknál csak a helyi költséget vetjük össze a teljes kerettel. A 400 Ft/EUR induló árfolyam szerkeszthető tervezési feltételezés, nem élő árfolyam.</p></div>
      <div className="tv-advisor-form-bottom"><button type="button" className="tv-advisor-reset" onClick={()=>{try{localStorage.setItem("travelvia-advisor-profile-v1",JSON.stringify(draft));setCloudMessage("Utazási profil mentve ezen az eszközön.");}catch{setCloudMessage("A profil nem menthető ezen az eszközön.");}}}>Profil mentése ezen az eszközön</button><button type="button" className="tv-advisor-reset" onClick={()=>{try{localStorage.removeItem("travelvia-advisor-profile-v1");setCloudMessage("Helyi profil törölve.");}catch{setCloudMessage("A helyi profil nem törölhető.");}}}>Mentett profil törlése</button><button className="tv-advisor-submit" type="submit" disabled={!today}><Search size={20}/> Úti célok ajánlása</button><button className="tv-advisor-reset" type="button" onClick={()=>{const now=budapestToday();setToday(now);setDraft(defaultDraft(now));setResult(null);setError('');}}>Alapbeállítások visszaállítása</button></div>
      {error&&<p role="alert" className="tv-advisor-error">{error}</p>}
    </form>
    {result?<AdvisorResults key={result.id} p={result.p} allRows={result.rows} heading={resultHeading} initialSelected={result.selected} cloud={result.cloud}/>:<section className="tv-advisor-ready"><Compass size={24}/><div><h3>Készen állsz a keresésre?</h3><p>Add meg a feltételeidet. Az ajánló kiszámolja a teljes csoportra vonatkozó helyi költségsávot, és megmutatja a megfelelő úti célokat.</p></div></section>}
  </>;
}


function AdvisorResults({p,allRows,heading,initialSelected,cloud}:{p:AdvisorProfile;allRows:AdvisorRow[];heading:RefObject<HTMLHeadingElement|null>;initialSelected?:string[];cloud?:CloudRef}){
  const [filter,setFilter]=useState<BudgetFilter>('all'),[sort,setSort]=useState<AdvisorSort>('recommended'),[styleOnly,setStyleOnly]=useState(false),[limit,setLimit]=useState(6);
  const [selected,setSelected]=useState<string[]>(initialSelected??[]),[open,setOpen]=useState(!!initialSelected?.length);
  const comparisonHeading=useRef<HTMLHeadingElement>(null);
  const {fares,search}=useFareQuotes(p);
  const items=comparedRows(p,allRows,selected,fares);
  const show=open&&items.length>=2;
  const rows=selectRecommendations(allRows,filter,sort,styleOnly);
  function toggle(slug:string){
    const next=toggleComparison(selected,slug);setSelected(next);
    if(next.length<2)setOpen(false);
  }
  function toggleOpen(){if(items.length>=2)setOpen(!show);}
  function closeComparison(){setOpen(false);requestAnimationFrame(()=>{const button=document.getElementById('tv-compare-toggle');button?.focus({preventScroll:true});button?.scrollIntoView({block:'center',behavior:'smooth'});});}
  useEffect(()=>{if(show){comparisonHeading.current?.focus({preventScroll:true});comparisonHeading.current?.scrollIntoView({block:'start',behavior:'smooth'});}},[show]);
  return <section className="tv-advisor-results" aria-labelledby="advisor-result-title">
      <div className="tv-advisor-results-heading"><div><h2 id="advisor-result-title" ref={heading} tabIndex={-1}>Neked ajánljuk</h2><p>{airports[p.origin]} · {dateLabel(p.start)} – {dateLabel(p.end)} · {days(p)} nap / {days(p)-1} éj · {p.people} fő · {p.style}</p></div><div className="tv-advisor-total"><small>Teljes csoportkeret</small><strong>{money(p.budget)}</strong></div></div>
      <p className="tv-advisor-small">{p.reserve===null?'Az alábbi keretmutatók kizárólag a helyi költségbecslésre vonatkoznak; a repülőjegy vagy egyéb oda-vissza utazás ára még nincs benne.':'A keretmutatók a helyi becsléshez hozzáadott '+money(p.reserve)+' utazási tartalékkal számolnak. Ez nem igazolt jegyár.'} Az ajánlási sorrend a keret, a választott stílus és az ajánlott utazási időszak alapján készül. Az indulási hely kizárja saját városát, és a járatkeresést tölti ki; nem igazol elérhető járatot.</p>
      <div className="tv-advisor-summary" aria-label="Keret szerinti összesítés">
        <div><small>Felső becslés is beleférhet</small><strong>{allRows.filter(x=>x.status==='within').length}</strong></div>
        <div><small>Csak alsó becslés férhet bele</small><strong>{allRows.filter(x=>x.status==='possible').length}</strong></div>
        <div><small>Becsült minimum keret felett</small><strong>{allRows.filter(x=>x.status==='over').length}</strong></div>
      </div>
      <div className="tv-advisor-filters">
        <label>Szűrés keret szerint<select aria-label="Szűrés keret szerint" value={filter} onChange={e=>{setFilter(e.target.value as BudgetFilter);setLimit(6);}}><option value="all">Minden úti cél</option><option value="possible">Legalább az alsó becslés beleférhet</option><option value="within">A felső becslés is beleférhet</option></select></label>
        <label>Rendezés<select aria-label="Rendezés" value={sort} onChange={e=>{setSort(e.target.value as AdvisorSort);setLimit(6);}}><option value="recommended">Ajánlott sorrend</option><option value="cheap">Legalacsonyabb becslés</option><option value="headroom">Legnagyobb fennmaradó keret</option></select></label>
        <label className="tv-advisor-checkbox"><input type="checkbox" checked={styleOnly} disabled={p.style==='Bármilyen'} onChange={e=>{setStyleOnly(e.target.checked);setLimit(6);}}/> Csak a kiválasztott stílus</label>
      </div>
      <p className="tv-advisor-result-count" role="status">{rows.length} találat · {Math.min(limit,rows.length)} megjelenítve</p>
      <ComparisonToolbar items={items} open={show} onOpen={toggleOpen} onRemove={toggle} onClear={()=>{setSelected([]);setOpen(false);}}/>
      <div hidden={items.length<2}><CloudSave kind="comparison" payload={{profile:p,slugs:selected}} initial={cloud} disabled={items.length<2}/></div>
      {show&&<Comparison p={p} items={items} search={slug=>void search(slug)} heading={comparisonHeading} onRemove={toggle} onClose={closeComparison}/>}
      {rows.length?<div className="tv-advisor-card-grid">{rows.slice(0,limit).map(row=><ResultCard key={row.d.slug} p={p} row={row} state={fares[row.d.slug]??idleFare} search={()=>void search(row.d.slug)} selected={selected.includes(row.d.slug)} disabled={selected.length>=3&&!selected.includes(row.d.slug)} onSelect={()=>toggle(row.d.slug)}/>)}</div>:<div className="tv-empty-guides"><h3>Nincs találat a kiválasztott szűrőkkel.</h3><p>A felső és alsó költségbecslés eltérhet. Próbálj más szűrést, keretet vagy időtartamot.</p><button className="tv-guide-main-link" onClick={()=>{setFilter('all');setStyleOnly(false);setLimit(6);}}>Minden úti cél megjelenítése</button></div>}
      {rows.length>limit&&<div className="tv-advisor-more"><button type="button" className="tv-guide-main-link" onClick={()=>setLimit(n=>n+6)}>További úti célok ({rows.length-limit}) ↓</button></div>}
      <p className="tv-advisor-small">A költségek tájékoztató jellegűek, nem garantált ajánlatok. A partneri jegyárakat a külön lekérés mutatja, és nem módosítja az alap rangsort. Az összehasonlítás a kiválasztott úti célokra szolgál, azonos utazási feltételekkel. A szálláskereső a megadott utazókat felnőttként kezeli; a végleges árakat, a gyermekárakat, a poggyászt és a szabad helyeket ellenőrizd a foglalási oldalon. <a href="/tajekoztato/partner">Partneri tájékoztató.</a></p>
    </section>;
}
