import {seo,Breadcrumb} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import {services} from '../marketplace';
export const metadata=seo("Utazási szolgáltatások | TravelVia","Autóbérlés, reptéri transzfer, programok és eSIM utazáshoz.","/szolgaltatasok");
export default function Page(){return <><EditorialNav/><main className="wrap editorial"><Breadcrumb items={[{name:"Utazási szolgáltatások",path:"/szolgaltatasok"}]}/><div className="kicker">TRAVELVIA · MARKETPLACE</div><h1>Minden, ami az utazáshoz kell</h1><p>Tervezd meg az utazás további részleteit. A foglalás mindig a külső szolgáltatónál történik.</p><div className="market-grid">{services.map(s=><a className="planner-card market-card" href={'/szolgaltatasok/'+s.slug} key={s.slug}><h2>{s.name}</h2><p>{s.intro}</p><strong>Felfedezés →</strong></a>)}</div></main><SiteFooter/></>}
