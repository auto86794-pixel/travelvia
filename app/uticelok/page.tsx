import Explorer from '../Explorer';
import {EditorialNav,SiteFooter} from '../Editorial';
export const metadata={title:'Úti célok és útikalauzok | TravelVia',description:'Ötven város és úti cél, látnivalók és gyakorlati utazási tippek.',alternates:{canonical:'/uticelok'}};
export default function Page(){return <><EditorialNav/><main className="wrap editorial"><div className="kicker">FEDEZD FEL A VILÁGOT</div><h1>Úti célok</h1><p>Válassz úti célt, ismerd meg a látnivalókat és tervezd meg az utazást.</p><a href="/orszagok">Országok böngészése →</a><Explorer/></main><SiteFooter/></>}
