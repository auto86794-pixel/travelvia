import {seo,Breadcrumb} from '../seo';
import Explorer from '../Explorer';
import {EditorialNav,SiteFooter} from '../Editorial';
export const metadata=seo("Úti célok és útikalauzok | TravelVia","Ötven város és úti cél, látnivalók és gyakorlati utazási tippek.","/uticelok");
export default function Page(){return <><EditorialNav/><main className="wrap editorial"><Breadcrumb items={[{name:"Úti célok",path:"/uticelok"}]}/><div className="kicker">FEDEZD FEL A VILÁGOT</div><h1>Úti célok</h1><p>Válassz úti célt, ismerd meg a látnivalókat és tervezd meg az utazást.</p><a href="/orszagok">Országok böngészése →</a><Explorer/></main><SiteFooter/></>}
