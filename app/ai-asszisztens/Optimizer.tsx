'use client';
import {useState} from 'react';
import {optimize,modes,type TravelMode} from './optimize';
import {recommend,type Preferences} from './engine';
import type {Budget} from '../fiok/budget';
const money=(n:number)=>n.toLocaleString('hu-HU')+' Ft';
const names=['Repülőjegy','Szállás','Étkezés','Helyi közlekedés','Programok','Biztosítás és egyéb'];
export default function Optimizer({destination,p,choices}:{destination:ReturnType<typeof recommend>[number],p:Preferences,choices:ReturnType<typeof recommend>}){
 const [mode,setMode]=useState<TravelMode>('gazdaságos');
 const [message,setMessage]=useState('');
 const r=optimize(destination.lowTotal,destination.highTotal,p.flight,p.budget,mode);
 const alternatives=choices.filter(d=>d.slug!==destination.slug&&d.lowTotal<destination.lowTotal);
 function transfer(){const b:Budget={destination:destination.name,people:p.people,days:p.days,budget:Math.round(p.budget),costs:[...r.costs,0]};try{sessionStorage.setItem('travelvia-budget-draft',JSON.stringify(b));window.location.href='/fiok#koltsegtervezo';}catch{setMessage('Az átadás nem sikerült. A költségeket kézzel is rögzítheted.');}}
 return <section className="ai-form"><h2>{destination.name} – Költségoptimalizáló</h2><label>Utazási mód<select value={mode} onChange={e=>setMode(e.target.value as TravelMode)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label><p>A kiegyensúlyozott becsléshez viszonyítunk. A helyi költségeket tervezési arányokkal bontjuk fel, nem élő árak alapján. A megadott repülőjegyár változatlan.</p><div className="ai-results"><article><small>Kiinduló becslés</small><h3>{money(r.baseline)}</h3></article><article><small>Választott mód</small><h3>{money(r.total)}</h3></article><article><small>{r.savings>=0?'Becsült különbség (megtakarítás)':'Becsült többlet'}</small><h3>{money(Math.abs(r.savings))}</h3></article></div><p role="status">{r.remaining>=0?'Fennmaradó keret: ':'Keret túllépése: '}{money(Math.abs(r.remaining))}</p>{names.map((n,i)=><div className="ai-day" key={n}><strong>{n}</strong><p>{money(r.original[i])} → {money(r.costs[i])}</p></div>)}{p.flight===0&&<p role="alert">A repülőjegy ára nincs megadva, így a teljes utazás költsége hiányos.</p>}<p>Javaslat: hasonlíts össze több indulási dátumot, válassz tömegközlekedést és ingyenes programokat, ellenőrizd a szállás teljes árát.</p>{alternatives.length>0&&<p>Olcsóbb becsült minimum: {alternatives.map(d=>`${d.name} (${money(d.lowTotal)})`).join(', ')}</p>}<button type="button" onClick={transfer}>Átvitel a költségtervezőbe</button> <a href="/fiok">Mentett árfigyelések</a><p role="status">{message}</p><p>Az árfigyeléshez külön ments tényleges keresést. A becslés nem foglalási ajánlat vagy garantált megtakarítás.</p></section>;
}
