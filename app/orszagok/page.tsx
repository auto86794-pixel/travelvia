import {seo,Breadcrumb} from '../seo';
import {countries,countrySlug} from '../countries';
import {EditorialNav,SiteFooter} from '../Editorial';
export const metadata=seo("Országok | TravelVia","Fedezd fel a TravelVia országonként rendezett útikalauzait, látnivalóit és utazási költségbecsléseit.","/orszagok");
export default function Page(){return <><EditorialNav/><main className="wrap editorial"><Breadcrumb items={[{name:"Országok",path:"/orszagok"}]}/><h1>Országok felfedezése</h1><div className="editorial-grid">{countries.map(c=><a className="editorial-card" key={c} href={'/orszagok/'+countrySlug(c)}><div><h3>{c}</h3>Úti célok →</div></a>)}</div></main><SiteFooter/></>}
