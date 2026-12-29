import {seo,Breadcrumb} from '../../seo';
import {EditorialNav,SiteFooter} from '../../Editorial';
import {services} from '../../marketplace';
import {activePartner} from '../../marketplace-server';
import destinations from '../../destinations.json';
import {notFound} from 'next/navigation';
type Props={params:Promise<{slug:string}>,searchParams:Promise<{cel?:string}>};
export async function generateMetadata({params}:Props){const {slug}=await params;const item=services.find(x=>x.slug===slug);return item?seo(item.name+' | TravelVia',item.intro,'/szolgaltatasok/'+slug):{};}
export default async function Page({params,searchParams}:Props){const {slug}=await params;const s=services.find(x=>x.slug===slug);if(!s)notFound();const {cel}=await searchParams;const city=destinations.find(d=>d.slug===cel);const partners=(await Promise.all(s.partners.map(p=>activePartner(p.id)))).filter(p=>p!==null);return <><EditorialNav/><main className="wrap editorial article"><Breadcrumb items={[{name:"Szolgáltatások",path:"/szolgaltatasok"},{name:s.name,path:"/szolgaltatasok/"+slug}]}/><h1>{s.name}</h1>{city&&<p>Úti cél: <a href={'/uticelok/'+city.slug}>{city.name}</a>. A szolgáltató oldalán válaszd ki a helyszínt.</p>}<p>{s.intro}</p><h2>Foglalás előtt</h2><ul>{s.tips.map(t=><li key={t}>{t}</li>)}</ul><h2>Partnerajánlatok</h2>{partners.length?partners.map(p=><div className="planner-card" key={p.id}><h3>{p.name}</h3><form action={'/api/partner/'+p.id} method="post"><button className="editorial-cta" type="submit">Ajánlatok megtekintése ↗</button></form><small>Partnerlink · jutalékot kaphatunk. Külső szolgáltató, nem élő árlista.</small></div>):<p>Ebben a kategóriában még nincs aktivált partnerajánlat.</p>}<p><a href="/tajekoztato/partner">Partneri tájékoztató</a></p></main><SiteFooter/></>}
