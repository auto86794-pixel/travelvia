import {EditorialNav,DestinationGrid,SiteFooter} from '../Editorial';
export const metadata={title:'Úti célok és útikalauzok | TravelVia',description:'Tíz város és úti cél, látnivalók és gyakorlati utazási tippek.',alternates:{canonical:'/uticelok'}};
export default function Page(){return <><EditorialNav/><main className="wrap editorial"><div className="kicker">FEDEZD FEL A VILÁGOT</div><h1>Úti célok</h1><p>Válassz úti célt, ismerd meg a látnivalókat és tervezd meg az utazást.</p><DestinationGrid/></main><SiteFooter/></>}
