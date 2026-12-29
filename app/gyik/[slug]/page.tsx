import {notFound} from 'next/navigation';
import {EditorialNav,SiteFooter} from '../../Editorial';
import {seo,Breadcrumb,JsonLd,base} from '../../seo';
import {faqGroups} from '../data';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return faqGroups.map(g=>({slug:g.slug}));}
export async function generateMetadata({params}:Props){const {slug}=await params;const g=faqGroups.find(x=>x.slug===slug);return g?seo(g.title+' – gyakori kérdések | TravelVia',g.description,'/gyik/'+slug):{};}
export default async function Page({params}:Props){const {slug}=await params;const g=faqGroups.find(x=>x.slug===slug);if(!g)notFound();const path='/gyik/'+slug;return <><EditorialNav/><main className="wrap editorial article"><Breadcrumb items={[{name:'Gyakori kérdések',path:'/gyik'},{name:g.title,path}]}/><JsonLd data={{'@context':'https://schema.org','@type':'FAQPage',url:base+path,inLanguage:'hu',mainEntity:g.questions.map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}))}}/><h1>{g.title} – gyakori kérdések</h1><p>{g.description}</p>{g.questions.map(x=><section key={x.q}><h2>{x.q}</h2><p>{x.a}</p></section>)}<h2>Kapcsolódó eszközök</h2>{g.links.map(x=><p key={x.path}><a href={x.path}>{x.name} →</a></p>)}<p><a href="/gyik">Minden gyakori kérdés →</a></p></main><SiteFooter/></>}
