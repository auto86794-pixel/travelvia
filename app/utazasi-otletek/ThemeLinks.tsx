import {ArrowUpRight, Flower2, Leaf, Snowflake, Sun} from 'lucide-react';
import destinations from '../destinations.json';
import {themeBase,themeHref,themeDestinations,themes,themesForDestination,type Theme} from './themes';

const seasonIcons=[Flower2,Sun,Leaf,Snowflake];
const styles=themes.filter(t=>t.group==='style');
const seasons=themes.filter(t=>t.group==='season');

export function StyleCards({items=styles}:{items?:Theme[]}) {
  return <div className="tv-theme-grid">{items.map(t=><a key={t.slug} className="tv-theme-card" href={themeHref(t)}>
    <div className="tv-theme-photo"><img loading="eager" decoding="async" width={400} height={250} src={'/photos/'+t.photo+'.webp'} alt={t.photoLabel+' – utazási illusztráció'}/></div>
    <div className="tv-theme-card-body"><h3>{t.shortTitle}</h3><span>{themeDestinations(destinations,t).length} úti cél <ArrowUpRight size={17} aria-hidden="true"/></span></div>
  </a>)}</div>;
}

export function SeasonCards() {
  return <div className="tv-season-grid">{seasons.map((t,i)=>{
    const Icon=seasonIcons[i];
    const months=['Március–május','Június–augusztus','Szeptember–november','December–február'][i];
    return <a className="tv-season-card" key={t.slug} href={themeHref(t)}>
      <span className={'tv-season-icon tv-season-'+i}><Icon size={24} aria-hidden="true"/></span>
      <span className="tv-season-copy"><strong>{t.shortTitle}</strong><small>{months}</small></span><ArrowUpRight size={17} aria-hidden="true"/>
    </a>;
  })}</div>;
}

export function ThemeHighlights(){
  return <section className="tv-discovery-section tv-theme-highlights" id="utazasi-otletek">
    <div className="tv-discovery-heading"><div><h2>Utazási ötletek</h2><p>Válassz az utazás hangulatához, költségkeretéhez vagy évszakához illő útikalauzokat.</p></div><a className="tv-guide-main-link" href={themeBase}>Összes válogatás <ArrowUpRight size={17} aria-hidden="true"/></a></div>
    <StyleCards/>
    <h3 className="tv-season-heading">Mikor utaznál?</h3>
    <SeasonCards/>
  </section>;
}

export function ThemeQuickLinks({slug}:{slug?:string}){
  const items=slug?themesForDestination(destinations,slug):styles;
  if(!items.length)return null;
  return <div className="tv-theme-quick"><strong>{slug?'Kapcsolódó utazási válogatások':'Utazási témák'}</strong><div className="tv-theme-chips">{items.map(t=><a key={t.slug} href={themeHref(t)}>{t.group==='season'?t.title:t.shortTitle}<ArrowUpRight size={14} aria-hidden="true"/></a>)}<a className="tv-theme-all-link" href={themeBase}>Összes ötlet <ArrowUpRight size={14} aria-hidden="true"/></a></div></div>;
}
