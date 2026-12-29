'use client';
import {services,marketplaceLink} from '../marketplace';
import {useEffect,useState} from 'react';
import destinations from '../destinations.json';
import {hotelLink} from '../partner';
import {budapestToday,readPlannerPrefill} from '../utazasajanlo/prefill';
const tasks=['Úti okmányok és belépési feltételek','Szállás és repülőjegy','Utasbiztosítás','Helyi közlekedés','Programjegyek','Csomagolás'];
type Plan={slug:string;start:string;end:string;people:number;level:string;rate:number;flight:number;notes:Record<string,string>;checked:string[]};
const initial:Plan={slug:'roma',start:'',end:'',people:2,level:'normal',rate:400,flight:0,notes:{},checked:[]};
const key='travelvia-plan-v1';
const money=(n:number)=>Math.round(n).toLocaleString('hu-HU')+' Ft';
export default function Planner(){
 const [p,setP]=useState<Plan>(initial),[message,setMessage]=useState('');
 useEffect(()=>{try{const raw=localStorage.getItem(key);if(raw){const v=JSON.parse(raw);if(v&&destinations.some(d=>d.slug===v.slug)&&typeof v.notes==='object'&&v.notes&&Array.isArray(v.checked))setP({...initial,...v});}}catch{}const q=new URLSearchParams(location.search);const slug=q.get('cel');if(destinations.some(d=>d.slug===slug)){const preset=readPlannerPrefill(q,budapestToday());setP(old=>({...old,slug:slug!,notes:{},...(preset?{...preset,checked:[],flight:0,level:'normal'}:{})}));}},[]);
 function update<K extends keyof Plan>(k:K,v:Plan[K]){setP(old=>({...old,[k]:v}));setMessage('');}
 const d=destinations.find(x=>x.slug===p.slug)||destinations[0];
 const nights=Math.round((Date.parse(p.end)-Date.parse(p.start))/86400000);
 const valid=Number.isFinite(nights)&&nights>=1&&nights<=30;
 const days=valid?nights+1:0;
 const daily=p.level==='budget'?d.low:p.level==='premium'?d.high:(d.low+d.high)/2;
 const people=Math.max(1,Math.min(12,p.people||1)),rate=Math.max(1,p.rate||1);
 const parts=[['Szállás',daily*.5*nights],['Étkezés',daily*.25*days],['Programok',daily*.15*days],['Helyi közlekedés',daily*.1*days]] as const;
 const total=valid?parts.reduce((s,x)=>s+x[1]*people*rate,0)+Math.max(0,p.flight||0)*people:0;
 const dayKey=(i:number)=>new Date(Date.parse(p.start)+i*86400000).toISOString().slice(0,10);
 return <><div className="planner-grid"><section className="planner-card"><h2>Utazási adatok</h2><div className="planner-fields">
 <label>Úti cél<select value={p.slug} onChange={e=>{setP(old=>({...old,slug:e.target.value,notes:{}}));setMessage('');}}>{destinations.map(x=><option key={x.slug} value={x.slug}>{x.name} – {x.country}</option>)}</select></label>
 <label>Érkezés<input type="date" value={p.start} onChange={e=>update('start',e.target.value)}/></label><label>Hazautazás<input type="date" min={p.start||undefined} value={p.end} onChange={e=>update('end',e.target.value)}/></label>
 <label>Utazók száma<input type="number" min="1" max="12" value={p.people} onChange={e=>update('people',Number(e.target.value))}/></label>
 <label>Utazási kategória<select value={p.level} onChange={e=>update('level',e.target.value)}><option value="budget">Takarékos</option><option value="normal">Kényelmes</option><option value="premium">Prémium</option></select></label>
 <label>Tervezési árfolyam (Ft/EUR)<input type="number" min="1" value={p.rate} onChange={e=>update('rate',Number(e.target.value))}/></label><label>Repülőjegy oda-vissza (Ft/fő)<input type="number" min="0" value={p.flight} onChange={e=>update('flight',Number(e.target.value))}/></label></div>
 <p>Ajánlott időszak: {d.season}. Szállás környéke: {d.area}.</p><a href={'/uticelok/'+d.slug}>Útikalauz megnyitása →</a></section>
 <section className="planner-card"><h2>Becsült költségkeret</h2>{valid?<><p>{days} nap · {nights} éjszaka · {people} fő</p><div className="planner-total">{money(total)}</div>{parts.map(([name,value])=><div className="planner-line" key={name}><span>{name}</span><strong>{money(value*people*rate)}</strong></div>)}<div className="planner-line"><span>Repülőjegy</span><strong>{money(Math.max(0,p.flight||0)*people)}</strong></div></>:<p>Válassz érkezési és hazautazási dátumot (1–30 éjszaka).</p>}<small>Tájékoztató becslés a város szerkesztői napi költségadataiból, megosztott szállással. Az árfolyam kézzel módosítható, nem élő ár. A repülőjegy csak megadott összeg esetén szerepel.</small><div className="planner-actions"><a className="editorial-cta" href={hotelLink(d.name,people,valid?p.start:'',valid?p.end:'')} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés ↗</a><a className="editorial-cta" href="/#kereso">Repülőjegy keresése</a></div></section></div>
 <section className="planner-card planner-no-print"><h2>Utazási szolgáltatások</h2><div className="market-grid">{services.map(s=><a key={s.slug} href={marketplaceLink(s.slug,d.slug)}>{s.name} →</a>)}</div></section><section className="planner-card"><h2>Napi programterv</h2>{valid?Array.from({length:days},(_,i)=>{const k=dayKey(i);const suggestion=i===days-1?'Hazautazás, szabad program':i<d.sights.length?d.sights[i]:'Szabad program, helyi felfedezés';return <label className="planner-day" key={k}><strong>{i+1}. nap · {k}</strong><textarea rows={2} value={p.notes[k]??suggestion} onChange={e=>update('notes',{...p.notes,[k]:e.target.value})}/></label>}):<p>A napi terv a dátumok megadása után jelenik meg.</p>}</section>
 <section className="planner-card"><h2>Utazási ellenőrzőlista</h2>{tasks.map(t=><label className="planner-check" key={t}><input type="checkbox" checked={p.checked.includes(t)} onChange={e=>update('checked',e.target.checked?[...p.checked,t]:p.checked.filter(x=>x!==t))}/>{t}</label>)}</section>
 <div className="planner-actions planner-no-print"><button className="editorial-cta" onClick={()=>{try{localStorage.setItem(key,JSON.stringify(p));setMessage('A terv mentve ezen a böngészőn.');}catch{setMessage('A böngésző nem engedélyezte a mentést.');}}}>Terv mentése</button><button className="editorial-cta" disabled={!valid} onClick={()=>window.print()}>Nyomtatás / PDF</button><button className="editorial-cta" onClick={()=>{if(confirm('Törlöd a mentett utazási tervet?')){try{localStorage.removeItem(key);}catch{}setP(initial);setMessage('A terv törölve a felületről.');}}}>Új terv</button></div><p role="status" className="planner-no-print">{message}</p><small className="planner-no-print">A mentés helyi, nem kerül a TravelVia szerverére. PDF: a nyomtatási ablakban válaszd a Mentés PDF-ként lehetőséget.</small></>;
}
