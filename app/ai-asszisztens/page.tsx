import {seo} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import Assistant from './Assistant';
export const metadata=seo("Intelligens utazási asszisztens | TravelVia","Személyre szabott úti célok, költségbecslés és napi programterv.","/ai-asszisztens");
export default function Page(){return <><EditorialNav/><main className="wrap editorial ai-page"><div className="kicker">TRAVELVIA · INGYENES UTAZÁSI ASSZISZTENS</div><h1>Merre utazz legközelebb?</h1><p>Találd meg a hozzád illő úti célt és tervezz a saját költségkereted alapján. Ingyenes, regisztráció és külső AI API nélkül.</p><Assistant/></main><SiteFooter/></>}
