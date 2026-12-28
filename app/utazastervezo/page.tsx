import {EditorialNav,SiteFooter} from '../Editorial';
import Planner from './Planner';
export const metadata={title:'Utazástervező és költségkalkulátor | TravelVia',description:'Tervezd meg utazásodat 50 úti célra, napi programokkal és költségkerettel.',alternates:{canonical:'/utazastervezo'}};
export default function Page(){return <><EditorialNav/><main className="wrap editorial planner"><div className="kicker">TRAVELVIA · TRAVEL PLANNER</div><h1>Tervezd meg az utazásod</h1><p>Úti cél, költségkeret és saját programok egy helyen.</p><Planner/></main><SiteFooter/></>}
