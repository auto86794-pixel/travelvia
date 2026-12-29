import {seo,Breadcrumb,JsonLd,base} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import Advisor from './Advisor';
export const metadata=seo('Ingyenes utazásajánló és úti cél összehasonlítás | TravelVia','Személyre szabott utazási ötletek 50 úti célból: indulási repülőtér, dátum, utazási stílus és teljes költségkeret alapján. Hasonlíts össze három úti célt regisztráció nélkül.','/utazasajanlo','santorini');
export default function Page(){return <><EditorialNav/><main className="wrap editorial tv-advisor-page">
  <Breadcrumb items={[{name:'Utazásajánló',path:'/utazasajanlo'}]}/>
  <JsonLd data={{'@context':'https://schema.org','@type':'WebPage',name:'TravelVia – Ingyenes utazásajánló',url:base+'/utazasajanlo',description:'Úti célok rangsorolása dátum, utazási stílus és költségkeret alapján, helyi becslésekből.'}}/>
  <section className="tv-advisor-hero"><div><h1>Merre utazz a keretedből?</h1><p>Találd meg a hozzád illő úti célokat az 50 TravelVia útikalauz alapján. Add meg a dátumot, a létszámot és a költségkeretet, majd hasonlíts össze akár három úti célt.</p><span>Ingyenes · regisztráció nélkül</span></div></section>
  <Advisor/>
  <section className="tv-advisor-explain"><h2>Hogyan működik?</h2><p>A helyi költségsávot a megadott napok, utazók és tervezési árfolyam alapján számítjuk. Előre kerülnek a kerethez jobban illeszkedő célok, majd a választott utazási stílust és az időszakot vesszük figyelembe. Az ajánlás után egyszerre legfeljebb három úti cél költségét, stílusát és szezonját hasonlíthatod össze. A rangsor a böngészőben készül, jegyárat csak kérésre töltünk le.</p><div className="tv-theme-chips"><a href="/uticelok">Mind az 50 útikalauz ↗</a><a href="/utazasi-otletek">Tematikus utazási ötletek ↗</a><a href="/ai-asszisztens">Utazási asszisztens és útiterv ↗</a></div></section>
</main><SiteFooter/></>}
