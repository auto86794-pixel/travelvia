import {seo,Breadcrumb} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import Assistant from './Assistant';
export const metadata=seo("Ingyenes utazási asszisztens | TravelVia","Magyar nyelvű utazási asszisztens: személyre szabott úti célok, napi útiterv és költségoptimalizálás, regisztráció nélkül.","/ai-asszisztens");
export default function Page(){return <><EditorialNav/><main className="wrap editorial ai-page"><Breadcrumb items={[{name:"Ingyenes utazási asszisztens",path:"/ai-asszisztens"}]}/><div className="kicker">TRAVELVIA · INGYENES UTAZÁSI ASSZISZTENS</div><h1>Merre utazz legközelebb?</h1><p>Találd meg a hozzád illő úti célt és tervezz a saját költségkereted alapján. Ingyenes, regisztráció és külső AI API nélkül.</p><p><a className="tv-guide-main-link" href="/utazasajanlo">Dátum és költségkeret szerinti utazásajánló →</a></p><Assistant/></main><SiteFooter/></>}
