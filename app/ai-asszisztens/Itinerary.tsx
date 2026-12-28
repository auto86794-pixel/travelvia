'use client';
import {useState} from 'react';
import type {Preferences,recommend} from './engine';
import {itinerary,type Pace} from './itinerary';
const money=(n:number)=>n.toLocaleString('hu-HU')+' Ft';
export default function Itinerary({destination,p}:{destination:ReturnType<typeof recommend>[number],p:Preferences}){
 const [pace,setPace]=useState<Pace>('normál');
 const [budget,setBudget]=useState(Math.round(p.budget*.15));
 const plan=itinerary(destination,p,pace,budget);
 return <section className="tv-itinerary"><h2>{destination.name} – {p.days} napos útiterv</h2><div className="ai-form tv-plan-controls"><div className="ai-fields"><label>Utazási tempó<select value={pace} onChange={e=>setPace(e.target.value as Pace)}>{(['nyugodt','normál','intenzív'] as const).map(v=><option key={v}>{v}</option>)}</select></label><label>Programokra szánt teljes keret (Ft)<input type="number" min={0} max={p.budget} value={budget} onChange={e=>setBudget(Math.min(p.budget,Math.max(0,Number(e.target.value)||0)))}/></label></div><button type="button" onClick={()=>window.print()}>Nyomtatás / PDF mentése</button></div><div className="ai-day"><strong>{p.people} fő · {p.days} nap · {pace} tempó</strong><p>Becsült programkeret: {money(plan.total)} · Megadott keret: {money(budget)}</p><p role="status">{plan.remaining<0?'Becsült túllépés: '+money(-plan.remaining):'Fennmaradó programkeret: '+money(plan.remaining)}</p></div>{plan.days.map(d=><article className="ai-day" key={d.day}><h3>{d.day}. nap</h3><p><strong>Délelőtt:</strong> {d.morning}</p><p><strong>Délután:</strong> {d.afternoon}</p><p><strong>Este:</strong> {d.evening}</p><p>Becsült programköltség: {money(d.estimate)}</p></article>)}<p>{destination.tip}</p><p>A programkeret tájékoztató jellegű, nem ellenőrzött belépőár. Nem tartalmaz szállást, étkezést vagy közlekedést; a korábbi teljes költségbecsléssel átfedhet, ezért nem adódik hozzá automatikusan. Érkezés és indulás napján az időpontokat a járathoz igazítsd. A nyitvatartásokat és útvonalakat külön ellenőrizd.</p></section>;
}
