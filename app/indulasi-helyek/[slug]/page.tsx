import {notFound} from 'next/navigation';
import {EditorialNav,SiteFooter} from '../../Editorial';
import {seo,Breadcrumb,JsonLd,base} from '../../seo';
import destinations from '../../destinations.json';
import {codes} from '../../fiok/codes';
import {flightSearchHref} from '../../uticelok/discovery';
import {origins,originBase} from '../data';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return origins.map(o=>({slug:o.slug}));}
export const dynamicParams=false;
export async function generateMetadata({params}:Props){const {slug}=await params;const o=origins.find(x=>x.slug===slug);return o?seo(`Repülőjegy és utazási ötletek ${o.from} | TravelVia`,o.intro,originBase+'/'+slug):{};}
export default async function Page({params}:Props){const {slug}=await params;const o=origins.find(x=>x.slug===slug);if(!o)notFound();const items=destinations.filter(d=>d.country!=='Magyarország'&&codes[d.slug]);const path=originBase+'/'+slug;return <><EditorialNav/><main className="wrap editorial article"><Breadcrumb items={[{name:'Indulási helyek',path:originBase},{name:o.name,path}]}/><JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage',name:`Utazás ${o.from}`,url:base+path}}/><h1>Repülőjegy és utazási ötletek {o.from}</h1><p>{o.intro}</p><p>Az alábbi célok keresési ötletek, nem igazolt közvetlen járatok vagy aktuális ajánlatok. Az átszállásokat és árakat a keresésben ellenőrizd.</p><a className="editorial-cta" href={flightSearchHref(o.code)}>Repülőjegykeresés →</a><h2>Fedezd fel az úti célokat</h2><div className="market-grid">{items.map(d=><section className="planner-card" key={d.slug}><h3>{d.name} – {d.country}</h3><p>{d.sights.join(' · ')}</p><a href={'/uticelok/'+d.slug}>Útikalauz →</a><p><a href={flightSearchHref(o.code,codes[d.slug])}>Repülőjegy keresése →</a></p></section>)}</div><h2>Más indulási lehetőségek</h2>{origins.filter(x=>x.slug!==slug).map(x=><p key={x.slug}><a href={originBase+'/'+x.slug}>Utazás {x.from} →</a></p>)}</main><SiteFooter/></>}
