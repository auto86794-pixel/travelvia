import {countries,countrySlug} from '../../countries';
import destinations from '../../destinations.json';
import {EditorialNav,SiteFooter} from '../../Editorial';
import {notFound} from 'next/navigation';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return countries.map(c=>({slug:countrySlug(c)}));}
export async function generateMetadata({params}:Props){const {slug}=await params;const c=countries.find(c=>countrySlug(c)===slug);return c?{title:c+' úti célok | TravelVia',description:c+' városai, látnivalói és utazási költségbecslések.',alternates:{canonical:'/orszagok/'+slug}}:{}}
export default async function Page({params}:Props){const {slug}=await params;const c=countries.find(c=>countrySlug(c)===slug);if(!c)notFound();return <><EditorialNav/><main className="wrap editorial"><h1>{c} – úti célok</h1><div className="editorial-grid">{destinations.filter(d=>d.country===c).map(d=><a className="editorial-card" key={d.slug} href={'/uticelok/'+d.slug}><div><h3>{d.name}</h3><p>{d.sights.join(' · ')}</p><p>{d.season}</p>Útikalauz →</div></a>)}</div></main><SiteFooter/></>}
