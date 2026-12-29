import {EditorialNav,SiteFooter} from '../Editorial';
import {seo,Breadcrumb} from '../seo';
import {faqGroups} from './data';
export const metadata=seo('Utazási gyakori kérdések | TravelVia','Repülőjegyek, utazási költségek és foglalások: gyakorlati válaszok egy helyen.','/gyik');
export default function Page(){return <><EditorialNav/><main className="wrap editorial article"><Breadcrumb items={[{name:'Gyakori kérdések',path:'/gyik'}]}/><h1>Utazási gyakori kérdések</h1><p>Válassz témát a tervezéshez és foglaláshoz.</p><div className="market-grid">{faqGroups.map(g=><section className="planner-card" key={g.slug}><h2><a href={'/gyik/'+g.slug}>{g.title}</a></h2><p>{g.description}</p></section>)}</div></main><SiteFooter/></>}
