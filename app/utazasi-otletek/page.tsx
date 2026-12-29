import {seo,Breadcrumb,JsonLd,base} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import {StyleCards,SeasonCards} from './ThemeLinks';
import {themes,themeBase,themeHref} from './themes';

export const metadata=seo('Utazási ötletek – tematikus és szezonális útikalauzok | TravelVia','Kedvező költségű, romantikus, családi, tengerparti és prémium utazási ötletek, valamint évszakonkénti úti cél válogatások.',themeBase,'santorini');

export default function Page(){
  return <><EditorialNav/><main className="wrap editorial tv-theme-page">
    <Breadcrumb items={[{name:'Utazási ötletek',path:themeBase}]}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage',name:'TravelVia – Utazási ötletek',url:base+themeBase,mainEntity:{'@type':'ItemList',itemListElement:themes.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.title,url:base+themeHref(t)}))}}}/>
    <section className="tv-theme-hero" style={{backgroundImage:"linear-gradient(90deg,#103c43f2 0%,#103c43bd 58%,#103c4344),url('/photos/santorini.webp')"}}>
      <div><h1>Utazási ötletek</h1><p>Találd meg az utazási stílusodhoz és a tervezett időszakhoz illő úti célokat az 50 TravelVia útikalauz között.</p><div className="tv-theme-hero-actions"><a className="tv-guide-main-link" href="#stilusok">Utazási stílusok ↓</a><a href="#evszakok" className="tv-theme-hero-link">Évszakok ↓</a></div></div>
    </section>
    <section id="stilusok" className="tv-discovery-section"><div className="tv-discovery-heading"><div><h2>Milyen utazásra vágysz?</h2><p>Öt tematikus válogatás helyi költségbecsléssel és városi útikalauzokkal.</p></div></div><StyleCards/></section>
    <section id="evszakok" className="tv-discovery-section"><div className="tv-discovery-heading"><div><h2>Utazás évszak szerint</h2><p>A kalauzok ajánlott időszakaiból összeállított úti célok.</p></div></div><SeasonCards/></section>
    <section className="tv-theme-planning"><div><h2>Tervezd meg a saját utazásod</h2><p>Szűrj ország és költségkeret alapján, vagy készíts személyre szabott útitervet.</p></div><div><a className="tv-guide-main-link" href="/utazasajanlo">Személyre szabott ajánló</a><a className="tv-guide-secondary-link" href="/uticelok#felfedezes">Úti cél keresése</a><a className="tv-guide-secondary-link" href="/utazastervezo">Utazástervező ↗</a></div></section>
  </main><SiteFooter/></>;
}
