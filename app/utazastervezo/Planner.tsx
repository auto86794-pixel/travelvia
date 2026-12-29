'use client';
import {useEffect,useState} from 'react';
import {ArrowUpRight,CalendarDays,Check,CheckSquare,Compass,PlaneTakeoff,Printer,Save,Wallet} from 'lucide-react';
import destinations from '../destinations.json';
import {services,marketplaceLink} from '../marketplace';
import {hotelLink} from '../partner';
import {budapestToday} from '../utazasajanlo/prefill';
import {money,dateLabel} from '../utazasajanlo/display';
import CloudSave,{type CloudRef} from '../fiok/CloudSave';
import FavoriteButton from '../fiok/FavoriteButton';
import {loadJourney} from '../fiok/journey-actions';
import {journeyMessage} from '../fiok/journey-model';
import {calculatePackages,changePlan,dailyPlan,destination,flightHref,initialPlan,legacyKey,maxAmount,originNames,packages,readPackagePrefill,restorePlan,storageKey,tasks,transportLabel,tripLength,validPlan,type Level,type Plan,type PackageEstimate} from './model';

const amountLabel=(p:Plan)=>p.transport===null?'A helyi költség becslése':p.transportSource==='reserve'?'Tartalékkal számolt teljes terv':'Becsült teljes költség';
const amountValue=(estimate:PackageEstimate)=>estimate.total??estimate.local;
function BudgetStatus({p,estimate}:{p:Plan;estimate:PackageEstimate}){
  if(estimate.remaining===null)return <small>Adj meg teljes keretet a keretértékeléshez.</small>;
  return <div className={'tv-package-budget '+(estimate.within?'tv-package-budget-ok':'tv-package-budget-over')}>
    <strong>{estimate.remaining>=0?'Marad: ':'Túllépés: '}{money(Math.abs(estimate.remaining))}</strong><small>{p.transport===null?'Csak helyi költség alapján – az utazás még nincs benne.':p.transportSource==='reserve'?'A kézi tartalékkal számolva.':'A megadott utazási költséggel számolva.'}</small>
  </div>;
}
function CostDetails({p,estimate}:{p:Plan;estimate:PackageEstimate}){
  return <><div className="tv-package-lines">{estimate.breakdown.map(part=><div className="planner-line" key={part.id} data-part={part.id}><span>{part.name}</span><strong>{money(part.amount)}</strong></div>)}<div className="planner-line tv-package-subtotal"><span>Helyi költség összesen</span><strong>{money(estimate.local)}</strong></div><div className="planner-line" data-part="transport"><span>{transportLabel(p.transportSource)}</span><strong>{p.transport===null?'Nincs megadva':money(p.transport)}</strong></div></div><div className="tv-package-total"><small>{amountLabel(p)}</small><strong data-package-total>{money(amountValue(estimate))}</strong>{p.transport===null&&<small>A teljes útiköltség még nem ismert.</small>}</div><BudgetStatus p={p} estimate={estimate}/></>;
}
function PackagePrint({p,estimate}:{p:Plan;estimate:PackageEstimate}){
  const d=destination(p.slug),length=tripLength(p)!;
  return <section className="tv-package-print"><header><small>TravelVia · Utazási terv</small><h1>{d.name} – {estimate.name} csomag</h1><p>{d.country} · {dateLabel(p.start)} – {dateLabel(p.end)} · {length.days} nap / {length.nights} éj · {p.people} fő</p><p>{p.origin?'Indulás: '+originNames[p.origin as keyof typeof originNames]+' · ':''}Tervezési árfolyam: {p.rate} Ft/EUR{p.budget!==null?' · Csoportkeret: '+money(p.budget):''}</p></header><h2>Költségterv</h2><CostDetails p={p} estimate={estimate}/><p className="tv-package-print-note">Tájékoztató helyi becslés; a repülőjegy vagy kézi tartalék nem igazolt foglalási ár. A szállás, étkezés, programok és közlekedés költsége becsült felosztás, nem szabad helyek vagy jegyárak ellenőrzése.</p><h2>Napi programterv</h2>{dailyPlan(p).map(day=><div className="tv-package-print-day" key={day.date}><strong>{day.day}. nap · {dateLabel(day.date)}</strong><p>{day.text}</p></div>)}<h2>Ellenőrzőlista</h2><ul className="tv-package-print-check">{tasks.map(task=><li key={task}>{p.checked.includes(task)?'☑':'□'} {task}</li>)}</ul><p className="tv-package-print-note">Az árakat és elérhetőséget a szolgáltatók oldalain ellenőrizd. travelvia.hu</p></section>;
}

export default function Planner(){
  const [p,setP]=useState<Plan>(initialPlan),[message,setMessage]=useState(''),[today,setToday]=useState(''),[imported,setImported]=useState(false);
  const [cloud,setCloud]=useState<CloudRef|null>(null),[cloudKey,setCloudKey]=useState(0),[loading,setLoading]=useState(false),[loadError,setLoadError]=useState('');
  useEffect(()=>{
    const now=budapestToday();setToday(now);
    const query=new URLSearchParams(location.search), id=query.get('saved');
    if(id){let cancelled=false;setLoading(true);void loadJourney(id).then(result=>{if(cancelled)return;if(result.ok===true&&result.record.kind==='plan'){setP(result.record.payload);setCloud({id:result.record.id,revision:result.record.revision});setMessage('Felhőből betöltött utazási terv.');}else setLoadError(result.ok===true?'A mentett elem nem utazási terv.':journeyMessage(result.reason));}).catch(()=>{if(!cancelled)setLoadError('A mentett terv nem tölthető be.');}).finally(()=>{if(!cancelled)setLoading(false);});return ()=>{cancelled=true;};}
    if(query.get('new')==='1')return;
    const preset=readPackagePrefill(query,now);
    if(preset){setP(preset);setImported(true);return;}
    try{const raw=localStorage.getItem(storageKey);const saved=raw?restorePlan(JSON.parse(raw)):null;if(saved){setP(saved);return;}}catch{}
    try{const raw=localStorage.getItem(legacyKey);const saved=raw?restorePlan(JSON.parse(raw),true):null;if(saved){setP(saved);setMessage('A korábban mentett utazási terved betöltve.');}}catch{}
  },[]);
  function update<K extends keyof Plan>(k:K,value:Plan[K]){setP(old=>changePlan(old,k,value));setMessage('');setImported(false);}
  const d=destination(p.slug),length=tripLength(p),valid=validPlan(p),estimates=calculatePackages(p),selected=estimates.find(x=>x.id===p.level),days=dailyPlan(p);
  const flight=today?flightHref(p,today):null;
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(p));setMessage('A terv mentve ezen a böngészőn.');}catch{setMessage('A böngésző nem engedélyezte a mentést.');}}
  function clear(){if(confirm('Törlöd a helyileg mentett tervet? A fiókba mentett tervek megmaradnak.')){try{localStorage.removeItem(storageKey);localStorage.removeItem(legacyKey);}catch{}setP(initialPlan);setCloud(null);setCloudKey(k=>k+1);setLoadError('');setImported(false);setMessage('A terv törölve a felületről.');if(new URLSearchParams(location.search).has('saved'))history.replaceState(null,'','/utazastervezo');}}
  const optionalAmount=(v:string)=>v.trim()===''?null:Number(v);
  if(loading)return <p role="status">Mentett utazási terv betöltése…</p>;
  return <>
    <div className="tv-package-screen">
      {loadError&&<div className="tv-package-warning" role="alert">{loadError} <a href="/fiok">My TravelVia belépés ↗</a></div>}
      {imported&&<div className="tv-package-import" role="status"><Check size={19} aria-hidden="true"/><div><strong>Úti cél átvéve</strong><p>{length?'A megadott utazási feltételeket betöltöttük. Az új terv csak a Terv mentése gombbal írja felül a korábbi mentést.':'Az útikalauzból kiválasztott úti cél betöltve. Add meg a dátumokat és a létszámot.'}</p></div></div>}
      <section className="planner-card tv-package-inputs"><div className="tv-package-section-heading"><Compass size={23} aria-hidden="true"/><h2>Utazási adatok</h2></div><div className="planner-fields">
        <label>Úti cél<select aria-label="Úti cél" value={p.slug} onChange={e=>update('slug',e.target.value)}>{destinations.map(x=><option key={x.slug} value={x.slug}>{x.name} – {x.country}</option>)}</select></label>
        <label>Indulási repülőtér<select aria-label="Indulási repülőtér" value={p.origin} onChange={e=>update('origin',e.target.value)}><option value="">Nincs kiválasztva</option>{Object.entries(originNames).map(([key,name])=><option key={key} value={key}>{name} ({key})</option>)}</select></label>
        <label>Érkezés<input aria-label="Érkezés" type="date" value={p.start} onChange={e=>update('start',e.target.value)}/></label>
        <label>Hazautazás<input aria-label="Hazautazás" type="date" min={p.start||undefined} value={p.end} onChange={e=>update('end',e.target.value)}/></label>
        <label>Utazók száma<input aria-label="Utazók száma" type="number" min="1" max="12" step="1" value={p.people||''} onChange={e=>update('people',Number(e.target.value))}/></label>
        <label>Teljes keret (Ft / csoport)<input aria-label="Teljes keret" type="number" min="1" max={maxAmount} step="1" placeholder="Opcionális" value={p.budget??''} onChange={e=>update('budget',optionalAmount(e.target.value))}/></label>
        <label>Tervezési árfolyam (Ft/EUR)<input aria-label="Tervezési árfolyam (Ft/EUR)" type="number" min="1" max="10000" step="1" value={p.rate||''} onChange={e=>update('rate',Number(e.target.value))}/></label>
        <label className="tv-package-transport">Oda-vissza utazási költség (Ft / csoport)<input aria-label="Oda-vissza utazási költség" type="number" min="0" max={maxAmount} step="1" placeholder="Ha még nem ismert, hagyd üresen" value={p.transport??''} onChange={e=>{setP(old=>({...old,transport:optionalAmount(e.target.value),transportSource:e.target.value.trim()===''?null:'manual'}));setMessage('');setImported(false);}}/><small data-transport-source={p.transportSource??'none'}>{transportLabel(p.transportSource)}{p.transportSource==='quote'?' – korábbi ár, ellenőrizd a partnernél.':p.transportSource==='reserve'?' – becslés, nem jegyár.':p.transport===null?' – a teljes költséghez add meg.':''}</small></label>
      </div><p className="tv-package-help">Bármely úti cél, indulási hely, dátum vagy létszám módosítása törli a korábbi utazási költséget, hogy ne maradjon érvényét vesztett jegyár. Az árfolyam kézi tervezési érték.</p><div className="tv-package-destination-note"><div><strong>{d.name} · {d.country}</strong><small>Ajánlott időszak: {d.season} · Szálláskörnyék: {d.area}</small></div><a className="tv-guide-secondary-link" href={'/uticelok/'+d.slug}>Útikalauz <ArrowUpRight size={15}/></a><FavoriteButton key={p.slug} slug={p.slug}/></div></section>
      <section className="tv-package-choice" aria-labelledby="tv-package-title"><div className="tv-package-section-heading"><Wallet size={23} aria-hidden="true"/><h2 id="tv-package-title">Válassz utazási csomagot</h2></div><p className="tv-package-help">Azonos út, három költségszint. A becslés a TravelVia helyi napi költségsávjából készül az összes utazóra.</p>
        {!valid&&<p className="tv-package-warning" role="status">Adj meg érvényes dátumokat (1–30 éjszaka), 1–12 utazót, érvényes árfolyamot és költségösszegeket a számításhoz.</p>}
        <fieldset className="tv-package-options"><legend className="tv-package-sr">Utazási kategória</legend>{packages.map(pack=>{const estimate=estimates.find(x=>x.id===pack.id);return <label className="tv-package-option" key={pack.id} data-level={pack.id} data-selected={p.level===pack.id}><input type="radio" name="package-level" value={pack.id} checked={p.level===pack.id} onChange={()=>update('level',pack.id as Level)}/><div className="tv-package-option-content"><span className="tv-package-option-title">{pack.name}</span><small>{pack.description}</small>{estimate&&<><small>{amountLabel(p)}</small><strong>{money(amountValue(estimate))}</strong>{p.budget!==null&&<span className={'tv-advisor-badge '+(estimate.within?'tv-advisor-within':'tv-advisor-over')}>{estimate.within?(p.transport===null?'Helyi költség belefér':'Becslés belefér'):'Keret felett'}</span>}</>}</div></label>})}</fieldset>
      </section>
      {valid&&selected&&length&&<div className="planner-grid tv-package-summary-grid"><section className="planner-card tv-package-cost" aria-labelledby="tv-package-cost-title"><div className="tv-package-section-heading"><Wallet size={22} aria-hidden="true"/><h2 id="tv-package-cost-title">{selected.name} költségterv</h2></div><p className="tv-package-help">{length.days} nap · {length.nights} éjszaka · {p.people} fő{p.budget!==null?' · '+money(p.budget)+' keret':''}</p><CostDetails p={p} estimate={selected}/><small className="tv-package-help">A helyi összeg a csomag szerinti napi becslés × napok × utazók × árfolyam. A négy helyi tétel becsült felosztás (50/25/15/10%), nem egyedi szállás- vagy programárajánlat.</small></section>
        <section className="planner-card tv-package-booking"><div className="tv-package-section-heading"><PlaneTakeoff size={22} aria-hidden="true"/><h2>Foglalás előkészítése</h2></div><p>{d.name} · {dateLabel(p.start)} – {dateLabel(p.end)} · {p.people} fő</p><a className="tv-advisor-submit" href={hotelLink(d.name,p.people,p.start,p.end)} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés <ArrowUpRight size={17}/></a>{flight?<a className="tv-guide-main-link" href={flight}>Repülőjegy keresése <ArrowUpRight size={16}/></a>:<p className="tv-package-help">Ehhez az úti célhoz nincs elérhető városi járatkeresési előkitöltés; a megadott utazási költséget más közlekedési módra is használhatod.</p>}{p.people>6&&flight&&<small className="tv-package-help">A járatkereső legfeljebb 6 fős keresést kezel; a csoportot több keresésben ellenőrizd.</small>}<p className="tv-package-help">A foglalás a szolgáltatónál történik. A csomagterv egyéni kalkuláció, nem foglalható utazási csomag vagy garantált ár.</p><div className="market-grid">{services.map(s=><a key={s.slug} href={marketplaceLink(s.slug,d.slug)}>{s.name} →</a>)}</div></section></div>}
      <section className="planner-card tv-package-itinerary"><div className="tv-package-section-heading"><CalendarDays size={23} aria-hidden="true"/><h2>Napi programterv</h2></div>{days.length?<><p className="tv-package-help">A javaslatokat szabadon átírhatod; a mentésben és a nyomtatásban a saját szöveged szerepel.</p>{days.map(day=><label className="planner-day" key={day.date}><strong>{day.day}. nap · {dateLabel(day.date)}</strong><textarea rows={2} maxLength={2000} value={day.text} onChange={e=>update('notes',{...p.notes,[day.date]:e.target.value})}/></label>)}</>:<p>A napi terv az érvényes utazási adatok megadása után jelenik meg.</p>}</section>
      <section className="planner-card tv-package-checks"><div className="tv-package-section-heading"><CheckSquare size={23} aria-hidden="true"/><h2>Utazási ellenőrzőlista</h2></div>{tasks.map(t=><label className="planner-check" key={t}><input type="checkbox" checked={p.checked.includes(t)} onChange={e=>update('checked',e.target.checked?[...p.checked,t]:p.checked.filter(x=>x!==t))}/>{t}</label>)}</section>
      <CloudSave key={cloudKey} kind="plan" payload={p} initial={cloud} disabled={!valid}/>
      <div className="planner-actions planner-no-print tv-package-controls"><button className="tv-advisor-submit" disabled={!valid} onClick={save}><Save size={17}/> Terv mentése</button><button className="tv-guide-main-link" disabled={!valid} onClick={()=>window.print()}><Printer size={17}/> Nyomtatás / PDF</button><button className="tv-advisor-reset" onClick={clear}>Új terv</button><a className="tv-guide-secondary-link" href="/utazasajanlo">Vissza az ajánlóhoz ↗</a></div><p role="status" className="planner-no-print">{message}</p><small className="tv-package-help">A mentés helyi, nem kerül a TravelVia szerverére. PDF: a nyomtatási ablakban válaszd a Mentés PDF-ként lehetőséget.</small>
    </div>
    {valid&&selected&&<PackagePrint p={p} estimate={selected}/>}
  </>;
}
