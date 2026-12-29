import {EditorialNav,SiteFooter} from '../Editorial';
import {seo,Breadcrumb} from '../seo';
import {origins,originBase} from './data';
export const metadata=seo('Repülőjegy keresése indulási hely szerint | TravelVia','Utazási ötletek Debrecenből, Budapestről és Bécsből. Hasonlítsd össze az indulási lehetőségeket.',originBase);
export default function Page(){return <><EditorialNav/><main className="wrap editorial article"><Breadcrumb items={[{name:'Indulási helyek',path:originBase}]}/><h1>Honnan indulnál?</h1><p>Válassz repülőteret, fedezd fel az úti célokat és indíts repülőjegykeresést.</p><div className="market-grid">{origins.map(o=><section key={o.slug} className="planner-card"><h2>Utazás {o.from}</h2><p>{o.intro}</p><a href={originBase+'/'+o.slug}>Úti célok és keresés →</a></section>)}</div></main><SiteFooter/></>}
