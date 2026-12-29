import {seo,Breadcrumb,JsonLd,base} from '../seo';
import Explorer from '../Explorer';
import {EditorialNav,SiteFooter} from '../Editorial';
import destinations from '../destinations.json';
import {WeekendIdeas,DepartureIdeas} from './DestinationCards';
import {ThemeQuickLinks} from '../utazasi-otletek/ThemeLinks';
export const metadata=seo("Úti célok és útikalauzok | TravelVia","Ötven város és úti cél, látnivalók, utazási stílus és költségkeret szerinti szűrés, valamint gyakorlati utazási tippek.","/uticelok");
export default function Page(){return <><EditorialNav/><main className="wrap editorial tv-discovery-page"><Breadcrumb items={[{name:"Úti célok",path:"/uticelok"}]}/><JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage',name:'TravelVia – Úti célok',url:base+'/uticelok',mainEntity:{'@type':'ItemList',itemListElement:destinations.map((d,i)=>({'@type':'ListItem',position:i+1,name:d.name,url:base+'/uticelok/'+d.slug}))}}}/><div className="tv-discovery-hero"><div><h1>Úti célok</h1><p>{destinations.length} útikalauz, látnivalók, költségbecslések és utazási ötletek egy helyen.</p><a className="editorial-cta" href="#felfedezes">Úti cél keresése ↓</a><a className="tv-discovery-hero-link" href="/orszagok">Országok böngészése ↗</a></div></div><p><a className="tv-guide-main-link" href="/utazasajanlo">Személyre szabott utazásajánló →</a></p><ThemeQuickLinks/><Explorer/><WeekendIdeas/><DepartureIdeas/></main><SiteFooter/></>}
