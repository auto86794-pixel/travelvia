import {ArrowUpRight, CalendarDays, MapPin, PlaneTakeoff} from 'lucide-react';
import destinations from '../destinations.json';
import {codes} from '../fiok/codes';
import {hotelLink} from '../partner';
import {ThemeHighlights} from '../utazasi-otletek/ThemeLinks';
import {cost, departureIdeas, featuredSlugs, flightSearchHref, selectDestinations, weekendSlugs, type Destination} from './discovery';

export function DestinationCard({d,days=3,compact=false,showHotel=false,showSeason=false}:{d:Destination;days?:number;compact?:boolean;showHotel?:boolean;showSeason?:boolean}) {
  const estimate=cost(d,days);
  const guide='/uticelok/'+d.slug;
  const code=codes[d.slug];
  return <article className={'tv-guide-card'+(compact?' tv-guide-card-compact':'')}>
    <a className="tv-guide-image" href={guide} aria-label={d.name+' útikalauza'}>
      {d.photo==='wing' ? <div className="tv-guide-placeholder"><MapPin size={35} aria-hidden="true"/><span>{d.country}</span></div> :
        <img src={'/photos/'+d.photo+'.webp'} alt={d.photo==='italy'?'Olaszországi utazási illusztráció':d.name+' – utazási illusztráció'} loading="lazy" decoding="async" width={640} height={360}/>}
      <span className="tv-guide-category">{d.category}</span>
    </a>
    <div className="tv-guide-body">
      <small>{d.country}</small>
      <h3><a href={guide}>{d.name}</a></h3>
      {!compact&&<p className="tv-guide-sights">{d.sights.slice(0,2).join(' · ')}</p>}
      {showSeason&&<p className="tv-guide-season"><CalendarDays size={15} aria-hidden="true"/> {d.season}</p>}
      <p className="tv-guide-cost"><strong>{estimate.low}–{estimate.high} €</strong><small>{days} nap / fő · helyi becslés</small></p>
      <div className="tv-guide-links">
        <a className="tv-guide-main-link" href={guide}>Útikalauz <ArrowUpRight size={17} aria-hidden="true"/></a>
        {code&&d.country!=='Magyarország' ? <a href={flightSearchHref('ALL',code)} className="tv-guide-secondary-link">Járatkeresés</a> : <a className="tv-guide-secondary-link" href={'/utazastervezo?cel='+d.slug}>Útiterv</a>}
      {showHotel&&<a href={hotelLink(d.name)} className="tv-guide-secondary-link" target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés <ArrowUpRight size={14} aria-hidden="true"/></a>}
      </div>
    </div>
  </article>;
}
export function DestinationCardGrid({items,days=3,compact=false,showHotel=false,showSeason=false}:{items:Destination[];days?:number;compact?:boolean;showHotel?:boolean;showSeason?:boolean}) {
  return <div className={'tv-guide-grid'+(compact?' tv-guide-grid-compact':'')}>{items.map(d=><DestinationCard key={d.slug} d={d} days={days} compact={compact} showHotel={showHotel} showSeason={showSeason}/>)}</div>;
}

export function WeekendIdeas() {
  const items=selectDestinations(destinations,weekendSlugs);
  return <section className="tv-discovery-section" id="hetvege">
    <div className="tv-discovery-heading"><div><h2><CalendarDays size={26} aria-hidden="true"/> Hétvégi utazások</h2><p>Válogatott ötletek háromnapos városnézéshez.</p></div><a href="/uticelok#felfedezes">További úti célok ↗</a></div>
    <div className="tv-weekend-grid">{items.map(d=><a key={d.slug} href={'/uticelok/'+d.slug} className="tv-weekend-item"><span><strong>{d.name}</strong><small>{d.country} · {d.low*3}–{d.high*3} €/fő</small></span><ArrowUpRight size={18}/></a>)}</div>
    <p className="tv-discovery-note">Helyi költségbecslés, oda- és visszautazás nélkül. Az időpont és az utazási idő befolyásolja, hogy belefér-e egy hétvégébe.</p>
  </section>;
}
export function DepartureIdeas() {
  return <section className="tv-discovery-section" id="indulasi-otletek">
    <div className="tv-discovery-heading"><div><h2><PlaneTakeoff size={26} aria-hidden="true"/> Honnan indulnál?</h2><p>Válassz repülőteret, majd keress járatokat a kiválasztott úti célhoz.</p></div></div>
    <div className="tv-departure-grid">{departureIdeas.map(origin=><article key={origin.code} className="tv-departure-card">
      <div className="tv-departure-title"><PlaneTakeoff size={23}/><h3>{origin.name}</h3></div>
      <div className="tv-departure-items">{selectDestinations(destinations,origin.slugs).map(d=><div key={d.slug}><a href={'/uticelok/'+d.slug}>{d.name}</a><a href={flightSearchHref(origin.code,codes[d.slug])} aria-label={origin.name+' – '+d.name+' járatkeresés'}>Járatkeresés <ArrowUpRight size={14}/></a></div>)}</div>
      <a className="tv-guide-main-link" href={flightSearchHref(origin.code)}>Összes járat keresése <ArrowUpRight size={17}/></a>
    </article>)}</div>
    <p className="tv-discovery-note">Szerkesztői utazási ötletek, nem menetrendi vagy élő ajánlatok. Az átszállások és a közvetlen járatok elérhetősége a keresés eredményétől függ.</p>
  </section>;
}
export function DestinationHighlights() {
  return <section className="wrap tv-home-discovery" id="celok">
    <div className="tv-discovery-heading"><div><div className="kicker">ÚTIKALAUZOK</div><h2>Merre indulnál?</h2><p>Fedezd fel az úti célokat, nézd meg a költségeket, majd tervezd meg az utazást.</p></div><a className="tv-guide-main-link" href="/uticelok">Mind az {destinations.length} úti cél <ArrowUpRight size={17}/></a></div>
    <DestinationCardGrid items={selectDestinations(destinations,featuredSlugs)}/>
    <p className="tv-discovery-note">Tájékoztató helyi költségbecslések szállásra, étkezésre és helyi közlekedésre; repülőjegy nélkül.</p>
    <ThemeHighlights/>
    <WeekendIdeas/>
    <DepartureIdeas/>
    <a className="tv-guide-secondary-link" href="/magazin">További utazási tippek a magazinban ↗</a>
  </section>;
}
