import {seo,Breadcrumb} from '../seo';
import {EditorialNav,SiteFooter} from '../Editorial';
import Planner from './Planner';
export const metadata=seo('Utazási csomagtervező és útiterv | TravelVia','Ingyenes utazási csomagtervező: három költségszint, szállás, étkezés, közlekedés, programok, nyomtatható útiterv és partneri keresés.','/utazastervezo','rome');
export default function Page(){return <><EditorialNav/><main className="wrap editorial planner tv-package-page"><div className="planner-no-print"><Breadcrumb items={[{name:'Utazástervező',path:'/utazastervezo'}]}/><section className="tv-package-hero"><div><h1>Utazási csomagtervező</h1><p>Alakítsd a kiválasztott úti célt saját utazási tervvé. Hasonlítsd össze a takarékos, kényelmes és prémium költségszinteket, majd állítsd össze a programjaidat.</p><span>Ingyenes · regisztráció nélkül</span></div></section></div><Planner/></main><SiteFooter/></>}
