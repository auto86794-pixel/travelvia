import {notFound} from 'next/navigation';
import {ArrowUpRight,Check} from 'lucide-react';
import {seo,Breadcrumb,JsonLd,base} from '../../seo';
import {EditorialNav,SiteFooter} from '../../Editorial';
import destinations from '../../destinations.json';
import {DestinationCardGrid} from '../../uticelok/DestinationCards';
import {themeBase,themeHref,themeDestinations,themes} from '../themes';
import {themeAdvisorHref} from '../../utazasajanlo/recommend';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return themes.map(t=>({slug:t.slug}));}
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  const theme=themes.find(t=>t.slug===slug);
  return theme?seo(theme.title+' | TravelVia',theme.description,themeHref(theme),theme.photo):{};
}
export default async function Page({params}:Props){
  const {slug}=await params;
  const theme=themes.find(t=>t.slug===slug);
  if(!theme)notFound();
  const items=themeDestinations(destinations,theme);
  const related=themes.filter(t=>t.slug!==slug).sort((a,b)=>Number(b.group===theme.group)-Number(a.group===theme.group)).slice(0,4);
  return <><EditorialNav/><main className="wrap editorial tv-theme-page">
    <Breadcrumb items={[{name:'Utazási ötletek',path:themeBase},{name:theme.shortTitle,path:themeHref(theme)}]}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage',name:theme.title,description:theme.description,url:base+themeHref(theme),mainEntity:{'@type':'ItemList',itemListElement:items.map((d,i)=>({'@type':'ListItem',position:i+1,name:d.name,url:base+'/uticelok/'+d.slug}))}}}/>
    <section className="tv-theme-hero" style={{backgroundImage:"linear-gradient(90deg,#103c43fa 0%,#103c43cc 57%,#103c4360),url('/photos/"+theme.photo+".webp')"}}>
      <div><h1>{theme.title}</h1><p>{theme.intro}</p><div className="tv-theme-hero-actions"><a className="tv-guide-main-link" href="#valogatas">{items.length} úti cél megtekintése ↓</a><a className="tv-theme-hero-link" href={themeBase}>Minden utazási ötlet ↗</a></div></div><span className="tv-theme-photo-label">{theme.photoLabel} – illusztráció</span>
    </section>
    <section id="valogatas" className="tv-discovery-section"><div className="tv-discovery-heading"><div><h2>Úti célok a válogatásban</h2><p>{theme.selection}</p></div><a href="/uticelok#felfedezes">Összes úti cél ↗</a></div>
      <div className="tv-theme-estimate"><strong>{theme.days} nap / fő</strong><span>Tájékoztató helyi becslés szállásra, étkezésre és helyi közlekedésre; repülőjegy nélkül. Nem élő ár vagy foglalási ajánlat.</span></div>
      <DestinationCardGrid items={items} days={theme.days} showHotel showSeason/>
      <p className="tv-discovery-note">A szálláskereső külső szolgáltatóhoz vezet, a link aktív partnerprogram esetén jutalékot eredményezhet. <a href="/tajekoztato/partner">Partneri tájékoztató.</a></p>
    </section>
    <section className="tv-theme-advice"><h2>Három szempont a tervezéshez</h2><ul>{theme.tips.map(t=><li key={t}><Check size={19} aria-hidden="true"/><span>{t}</span></li>)}</ul><div className="tv-advisor-theme-actions"><a href={themeAdvisorHref(theme.slug)} className="tv-guide-main-link">Személyre szabott ajánló <ArrowUpRight size={17} aria-hidden="true"/></a><a href="/utazastervezo" className="tv-guide-secondary-link">Utazás megtervezése ↗</a></div></section>
    <section className="tv-discovery-section"><h2>További utazási ötletek</h2><div className="tv-theme-chips">{related.map(t=><a key={t.slug} href={themeHref(t)}>{t.shortTitle}<ArrowUpRight size={15}/></a>)}<a className="tv-theme-all-link" href={themeBase}>Minden válogatás <ArrowUpRight size={15}/></a></div></section>
  </main><SiteFooter/></>;
}
