"use client";
import {useState} from 'react';
import {rank, type Profile} from './ranking';
import {codes} from './codes';
import {hotelLink} from '../partner';
import {comparisonCost, cheapestComplete} from './comparison';
type Fare = {price:number; link:string};
const money = (n:number) => n.toLocaleString('hu-HU')+' Ft';
export default function Comparison({p, rows, remove, clear}: {p:Profile; rows:ReturnType<typeof rank>; remove:(slug:string)=>void; clear:()=>void}) {
 const [fares,setFares]=useState<Record<string,Fare>>({});
 const [status,setStatus]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState(false);
 const items=rows.map(r=>({...r,localLow:r.low,localHigh:r.high,...comparisonCost(r.low,r.high,fares[r.d.slug]?.price??null,p.budget)}));
 const best=cheapestComplete(items.map(r=>({slug:r.d.slug,high:r.high,complete:r.complete})));
 async function search(){
  setBusy(true);setFares({});setStatus({});
  try { await Promise.all(rows.map(async ({d})=>{
   const slug=d.slug, code=codes[slug];
   if(!code){setStatus(s=>({...s,[slug]:'Nincs támogatott repülőtér.'}));return;}
   try {
    const q=new URLSearchParams({from:p.origin,to:code,date:p.start,back:p.end,people:String(p.people),round:'1'});
    const res=await fetch('/api/flights?'+q,{signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error();
    const data=await res.json();
    const f=data.fares?.filter((x:{city:string;start:string;end:string;unit:number;link:string})=>x.city===code&&x.start===p.start&&x.end===p.end&&Number.isFinite(x.unit)&&x.unit>0&&typeof x.link==='string'&&x.link.startsWith('https://www.aviasales.com/search/')).sort((a:{unit:number},b:{unit:number})=>a.unit-b.unit)[0];
    if(!f){setStatus(s=>({...s,[slug]:'Nincs elérhető jegyár.'}));return;}
    setFares(s=>({...s,[slug]:{price:Math.round(f.unit*p.people),link:f.link}}));
   }catch{setStatus(s=>({...s,[slug]:'A jegyár most nem elérhető.'}));}
  })); }finally{setBusy(false);}
 }
 return <section className="tv-comparison" id="osszehasonlitas" aria-label="Úti célok összehasonlítása">
 <h3>Úti célok összehasonlítása ({rows.length}/3)</h3><p>Azonos időszak, létszám és költségkeret. A helyi költség szállást, étkezést és helyi közlekedést is tartalmaz; nem élő szállásár.</p>
 <div className="tv-chips"><button type="button" disabled={busy||!rows.length} onClick={search}>{busy?'Jegyárak keresése…':'Repülőjegyárak összehasonlítása'}</button><button type="button" onClick={clear}>Kijelölések törlése</button></div>
 <div className="tv-cards">{items.map(r=><article key={r.d.slug}><img src={'/photos/'+r.d.photo+'.webp'} alt="" loading="lazy"/><div><small>{r.d.country}</small><h3>{r.d.name}</h3>{best.includes(r.d.slug)&&<strong className="tv-budget-tag">Legalacsonyabb felső összköltségbecslés</strong>}
 <small>Helyi költség (összes utazó)</small><b>{money(r.localLow)} – {money(r.localHigh)}</b>
 <small>Retúrjegy (összes utazó)</small><b>{fares[r.d.slug]?money(fares[r.d.slug].price):'Még nincs ár'}</b><small role="status">{status[r.d.slug]}</small>
 <small>{r.complete?'Becsült teljes költség':'Részösszeg, repülőjegy nélkül'}</small><b>{money(r.low)} – {money(r.high)}</b><p>{r.remaining>=0?'Felső becslés után marad: ':'Felső becslés túllépése: '}{money(Math.abs(r.remaining))}{!r.complete?' (jegy nélkül)':''}</p>
 {fares[r.d.slug]&&<a href={fares[r.d.slug].link} target="_blank" rel="sponsored noopener noreferrer">Repülőjegy ellenőrzése ↗</a>}<a href={hotelLink(r.d.name,p.people,p.start,p.end)} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés ↗</a><a href="#arfigyelo" onClick={()=>window.dispatchEvent(new CustomEvent('travel-choice',{detail:{...p,slug:r.d.slug}}))}>Árfigyelő beállítása ↓</a><a href="#koltsegtervezo" onClick={()=>window.dispatchEvent(new CustomEvent("travel-budget",{detail:{destination:r.d.name,people:p.people,days:1+Math.round((Date.parse(p.end)-Date.parse(p.start))/86400000),budget:p.budget,costs:[fares[r.d.slug]?.price??0,0,0,0,0,0,r.localHigh]}}))}>Költségtervezőbe ↓</a><button type="button" onClick={()=>remove(r.d.slug)}>Eltávolítás</button></div></article>)}</div><small>Az árak tájékoztató jellegűek, a foglalás külső szolgáltatónál történik. A legkedvezőbb teljes becslést csak akkor jelöljük, ha minden kijelölt célhoz van jegyár.</small></section>;
}
