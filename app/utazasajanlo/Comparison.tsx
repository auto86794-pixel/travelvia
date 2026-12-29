'use client';
import {ArrowUpRight,Check,GitCompareArrows,PlaneTakeoff,X} from 'lucide-react';
import {hotelLink} from '../partner';
import {days,flightSearchUrl,plannerUrl,type AdvisorProfile} from './recommend';
import {comparisonHighlights,type ComparedRow} from './compare';
import {money,range,statusText} from './display';
import type {RefObject} from 'react';

function FareCell({item,search}:{item:ComparedRow;search:(slug:string)=>void}){
  if(!item.supported)return <span className="tv-compare-muted">Nincs városi jegyár-lekérés.</span>;
  if(item.quote)return <><strong>{money(item.quote.price)}</strong><a className="tv-compare-link" href={item.quote.link} target="_blank" rel="sponsored noopener noreferrer">Jegyár ellenőrzése <ArrowUpRight size={14}/></a></>;
  return <><button type="button" className="tv-advisor-ticket-button" disabled={item.state.status==='busy'} onClick={()=>search(item.slug)}>{item.state.status==='busy'?'Keresés…':item.state.status==='idle'?'Jegyár lekérése':'Újrapróbálás'}</button>
    {item.state.status==='empty'&&<small role="status">Ezekre a dátumokra nincs megjeleníthető korábbi ár.</small>}
    {item.state.status==='error'&&<small role="status">A jegyár most nem érhető el.</small>}
  </>;
}
export function ComparisonToolbar({items,open,onOpen,onRemove,onClear}:{items:ComparedRow[];open:boolean;onOpen:()=>void;onRemove:(slug:string)=>void;onClear:()=>void}){
  return <div className={'tv-compare-toolbar'+(items.length&&!open?' tv-compare-toolbar-active':'')}>
    <div className="tv-compare-toolbar-top"><div className="tv-compare-toolbar-label"><GitCompareArrows size={21} aria-hidden="true"/><div><strong>Úti célok összehasonlítása</strong><small role="status">{items.length===0?'Jelölj ki 2 vagy 3 úti célt a kártyákon.':`${items.length}/3 kiválasztva${items.length===3?' · Elérted a maximumot.':''}`}</small></div></div>
      <button type="button" className="tv-guide-main-link tv-compare-open" id="tv-compare-toggle" onClick={onOpen} disabled={items.length<2} aria-expanded={open} aria-controls={open?'travelvia-comparison':undefined}>{open?'Összehasonlítás elrejtése':'Összehasonlítás megnyitása'}</button>
    </div>
    {items.length>0&&<div className="tv-compare-selection">{items.map(item=><button type="button" className="tv-compare-chip" key={item.slug} onClick={()=>onRemove(item.slug)} aria-label={item.row.d.name+' eltávolítása a kiválasztásból'}>{item.row.d.name}<X size={15} aria-hidden="true"/></button>)}<button type="button" className="tv-advisor-reset" onClick={onClear}>Kijelölések törlése</button></div>}
  </div>;
}
export default function Comparison({p,items,search,heading,onRemove,onClose}:{p:AdvisorProfile;items:ComparedRow[];search:(slug:string)=>void;heading:RefObject<HTMLHeadingElement|null>;onRemove:(slug:string)=>void;onClose:()=>void}){
  const winners=comparisonHighlights(items,p.style!=='Bármilyen');
  const eligible=items.filter(x=>x.supported&&!x.quote&&x.state.status!=='busy');
  const busy=items.some(x=>x.state.status==='busy');
  return <section className="tv-compare-panel" id="travelvia-comparison" aria-labelledby="tv-compare-title">
    <div className="tv-compare-heading"><div><h3 id="tv-compare-title" ref={heading} tabIndex={-1}>Összehasonlítás</h3><p>{p.people} fő · {days(p)} nap · azonos dátumok · {money(p.budget)} teljes keret</p></div><button type="button" className="tv-advisor-submit tv-compare-batch" disabled={!eligible.length} onClick={()=>eligible.forEach(x=>search(x.slug))}><PlaneTakeoff size={17} aria-hidden="true"/>{eligible.length?'Kiválasztott jegyárak lekérése':busy?'Jegyárak keresése…':items.some(x=>x.quote)?'Jegyárak lekérve':'Nincs lekérdezhető jegyár'}</button></div>
    <div className="tv-compare-note" role="status">{winners.total.length?'Minden kiválasztott úti célhoz van korábban talált retúrjegyár. A teljes költség kiemelése a felső becslések összevetésén alapul.':'A teljes költség szerinti győztest csak akkor emeljük ki, ha minden kiválasztott célhoz rendelkezésre áll korábban talált retúrjegyár. Addig a helyi költségek hasonlíthatók össze.'} {p.reserve!==null?'A kézi tartalék külön tervezési becslés; a talált jegyárral nem adjuk össze.':''}</div>
    <p className="tv-compare-mobile-hint">A többi úti cél megtekintéséhez görgesd oldalra a táblázatot.</p>
    <div className="tv-compare-scroll" tabIndex={0} role="region" aria-label="Összehasonlító táblázat, vízszintesen görgethető">
      <table className="tv-compare-table" data-count={items.length}><caption className="tv-compare-sr">Költségek, stílus, időszak és partneri keresők összehasonlítása</caption>
        <thead><tr><th scope="col">Szempont</th>{items.map(item=><th key={item.slug} scope="col" data-compare-slug={item.slug}><div className="tv-compare-destination"><div><small>{item.row.d.country}</small><a href={'/uticelok/'+item.slug}>{item.row.d.name}</a></div><button type="button" className="tv-compare-remove" onClick={()=>onRemove(item.slug)} aria-label={item.row.d.name+' eltávolítása az összehasonlításból'}><X size={19} aria-hidden="true"/></button></div></th>)}</tr></thead>
        <tbody>
          <tr data-compare-row="local"><th scope="row">Helyi költség</th>{items.map(item=><td key={item.slug}><strong>{range(item.row.low,item.row.high)}</strong>{winners.local.includes(item.slug)&&<span className="tv-compare-tag" data-winner="local"><Check size={14} aria-hidden="true"/>Legalacsonyabb helyi felső becslés</span>}</td>)}</tr>
          {p.reserve!==null&&<tr data-compare-row="reserve"><th scope="row">Helyi költség + tartalék<small>{money(p.reserve)} / csoport</small></th>{items.map(item=><td key={item.slug}><strong>{range(item.row.planned.low,item.row.planned.high)}</strong><small>Tervezett összeg, nem jegyár</small></td>)}</tr>}
          <tr data-compare-row="fare"><th scope="row">Korábbi retúrjegyár<small>{p.people} főre</small></th>{items.map(item=><td key={item.slug}><FareCell item={item} search={search}/></td>)}</tr>
          <tr data-compare-row="total" className="tv-compare-total-row"><th scope="row">Becsült teljes költség<small>Helyi + retúrjegy</small></th>{items.map(item=><td key={item.slug}>{item.total?<><strong className="tv-compare-total-value">{range(item.total.low,item.total.high)}</strong>{winners.total.includes(item.slug)&&<span className="tv-compare-tag" data-winner="total"><Check size={14} aria-hidden="true"/>Legkedvezőbb teljes felső becslés</span>}</>:<span className="tv-compare-muted">Jegyár nélkül nem számítható.</span>}</td>)}</tr>
          <tr data-compare-row="budget"><th scope="row">Kerethez viszonyítva</th>{items.map(item=><td key={item.slug}><span className={'tv-advisor-badge tv-advisor-'+item.status}>{statusText(item.status)}</span><small>{item.basis==='ticket'?'Helyi + jegyár':item.basis==='reserve'?'Helyi + kézi tartalék':'Csak helyi költség'}</small><strong>{item.evaluated.remaining>=0?'Marad: ':'Túllépés: '}{money(Math.abs(item.evaluated.remaining))}</strong><small>A felső becslés alapján</small></td>)}</tr>
          <tr data-compare-row="style"><th scope="row">Utazási stílus</th>{items.map(item=><td key={item.slug}><span className={'tv-advisor-badge '+(item.row.styleMatch?'tv-advisor-positive':'tv-advisor-neutral')}>{p.style==='Bármilyen'?'Nincs stílusmegkötés':item.row.styleMatch?'Illeszkedik: '+p.style:'Más utazási stílus'}</span><small>{item.row.d.category}</small></td>)}</tr>
          <tr data-compare-row="season"><th scope="row">Ajánlott időszak</th>{items.map(item=><td key={item.slug}><strong>{item.row.d.season}</strong><small>{item.row.matchedDays}/{days(p)} nap ajánlott időszakban</small><span className="tv-compare-season-meter" aria-hidden="true"><span style={{width:(item.row.matchedDays/days(p)*100)+'%'}}/></span>{winners.fit.includes(item.slug)&&<span className="tv-compare-tag" data-winner="fit"><Check size={14} aria-hidden="true"/>Legjobb illeszkedés a kijelöltek közül</span>}</td>)}</tr>
          <tr data-compare-row="actions"><th scope="row">Továbblépés</th>{items.map(item=>{const flight=flightSearchUrl(p,item.row);return <td key={item.slug}><div className="tv-compare-actions"><a className="tv-guide-main-link" href={'/uticelok/'+item.slug}>Útikalauz <ArrowUpRight size={14}/></a><a href={hotelLink(item.row.d.name,p.people,p.start,p.end)} target="_blank" rel="sponsored noopener noreferrer">Szálláskeresés ↗</a>{flight&&<a href={flight}>Járatkereső ↗</a>}<a href={plannerUrl(p,item.slug,item.quote)}>Útiterv és csomag ↗</a></div></td>})}</tr>
        </tbody>
      </table>
    </div>
    <p className="tv-advisor-small">A kiemelések holtversenyt is jelölhetnek. A stílus- és szezonilleszkedés a választott stílust, majd az ajánlott napok számát veszi figyelembe, a kerettől függetlenül. A retúrjegyár korábbi partneri adat, nem foglalási garancia; a végleges költséget a szolgáltatónál ellenőrizd.</p>
    <button type="button" className="tv-guide-main-link tv-compare-back" onClick={onClose}>Vissza az ajánlásokhoz</button>
  </section>;
}
