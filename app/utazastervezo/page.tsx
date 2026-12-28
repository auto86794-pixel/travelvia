import {seo,Breadcrumb} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import Planner from './Planner';
export const metadata=seo("Utazástervező | TravelVia","Ingyenes utazási költségkalkulátor és útiterv: tervezz szállást, étkezést, közlekedést és programokat a saját keretedből.","/utazastervezo");
export default function Page(){return <><EditorialNav/><main className="wrap editorial planner"><Breadcrumb items={[{name:"Utazástervező",path:"/utazastervezo"}]}/><div className="kicker">TRAVELVIA · TRAVEL PLANNER</div><h1>Tervezd meg az utazásod</h1><p>Úti cél, költségkeret és saját programok egy helyen.</p><Planner/></main><SiteFooter/></>}
