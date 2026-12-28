'use client';
import {useState} from 'react';
import {Search} from 'lucide-react';
import destinations from './destinations.json';
import {defaultFilters, filterDestinations, styles, type Filters} from './uticelok/discovery';
import {DestinationCardGrid} from './uticelok/DestinationCards';
const countries=[...new Set(destinations.map(d=>d.country))].sort((a,b)=>a.localeCompare(b,'hu'));
export default function Explorer(){
  const [filters,setFilters]=useState<Filters>(defaultFilters);
  const update=<K extends keyof Filters,>(key:K,value:Filters[K])=>setFilters(f=>({...f,[key]:value}));
  const filtered=filterDestinations(destinations,filters);
  return <section id="felfedezes" className="tv-discovery-section">
    <h2>Találd meg a következő úti célod</h2>
    <div className="tv-discovery-filters">
      <div className="tv-filter-grid">
        <label className="tv-filter-search">Keresés<span><Search size={18}/><input value={filters.query} onChange={e=>update('query',e.target.value)} placeholder="Város, ország, látnivaló"/></span></label>
        <label>Ország<select aria-label="Ország" value={filters.country} onChange={e=>update('country',e.target.value)}><option value="">Mindegyik ország</option>{countries.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Utazási stílus<select aria-label="Utazási stílus" value={filters.style} onChange={e=>update('style',e.target.value)}><option value="">Bármilyen</option>{styles.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <label>Időtartam<select aria-label="Időtartam" value={filters.days} onChange={e=>update('days',Number(e.target.value))}>{[3,5,7].map(n=><option key={n} value={n}>{n} nap</option>)}</select></label>
        <label>Helyi keret / fő (EUR)<select aria-label="Helyi keret / fő (EUR)" value={filters.budget??''} onChange={e=>update('budget',e.target.value?Number(e.target.value):null)}><option value="">Bármennyi</option>{[300,500,750,1000,1500,2000].map(n=><option key={n} value={n}>Legfeljebb {n} €</option>)}</select></label>
        <label>Rendezés<select aria-label="Rendezés" value={filters.sort} onChange={e=>update('sort',e.target.value)}><option value="featured">Ajánlott sorrend</option><option value="budget">Költség szerint növekvő</option><option value="name">Név szerint</option></select></label>
      </div>
      <p className="tv-discovery-note">A keretszűrő a teljes időtartamra számított felső helyi költségbecslést használja, repülőjegy nélkül.</p>
      <div className="tv-filter-summary"><strong role="status">{filtered.length} / {destinations.length} úti cél</strong><button type="button" onClick={()=>setFilters(defaultFilters)}>Szűrők törlése</button></div>
    </div>
    {filtered.length>0?<DestinationCardGrid items={filtered} days={filters.days}/>:<div className="tv-empty-guides"><h3>Nincs találat a kiválasztott szűrőkkel.</h3><p>Próbálj rövidebb utazást vagy magasabb költségkeretet.</p><button className="tv-guide-main-link" onClick={()=>setFilters(defaultFilters)}>Összes úti cél megjelenítése</button></div>}
  </section>;
}
