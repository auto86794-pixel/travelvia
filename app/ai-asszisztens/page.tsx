import {EditorialNav,SiteFooter} from '../Editorial';
import Assistant from './Assistant';
export const metadata={title:'Intelligens utazási asszisztens | TravelVia',description:'Személyre szabott úti célok, költségbecslés és napi programterv.',alternates:{canonical:'/ai-asszisztens'}};
export default function Page(){return <><EditorialNav/><main className="wrap editorial ai-page"><div className="kicker">TRAVELVIA · TRAVEL ASSISTANT</div><h1>Merre utazz legközelebb?</h1><p>Találd meg a hozzád illő úti célt és tervezz a saját költségkereted alapján.</p><Assistant/></main><SiteFooter/></>}
