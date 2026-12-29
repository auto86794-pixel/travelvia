import {authorized} from '../../auth';
import {db} from '../../db';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Partneri kattintások',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{days?:string}>}){
 if(!await authorized())redirect('/admin');const q=await searchParams;const days=q.days==='7'?7:q.days==='90'?90:30;
 let rows:{day:string;partner_id:string;destination:string;source:string;clicks:number}[]=[];let failed=false;
 try{const sql=db();const data=await sql`SELECT day::text,partner_id,destination,source,clicks::text FROM public.travelvia_click_dimensions WHERE day BETWEEN (now() AT TIME ZONE 'UTC')::date-(${days}::int-1) AND (now() AT TIME ZONE 'UTC')::date ORDER BY day DESC`;rows=data.map(r=>({day:String(r.day),partner_id:String(r.partner_id),destination:String(r.destination),source:String(r.source),clicks:Number(r.clicks)}));}catch{failed=true;}
 const group=(key:'day'|'partner_id'|'destination'|'source')=>{const m=new Map<string,number>();for(const r of rows)m.set(r[key],(m.get(r[key])||0)+r.clicks);return [...m].sort((a,b)=>key==='day'?a[0].localeCompare(b[0]):b[1]-a[1]);};
 return <main className="tv-admin"><h1>Partneri kattintások</h1><a href="/admin/partners">Vissza a partnerközpontba</a><nav>{[7,30,90].map(d=><a key={d} href={'?days='+d} aria-current={days===d?'page':undefined} style={{marginRight:16}}>{d} nap</a>)}</nav><p>UTC napok. Csak a 3.2.1 óta részletezett kattintások; nem foglalások vagy egyedi látogatók.</p>{failed?<p role="alert">A statisztika nem elérhető. Ellenőrizd a migrációt.</p>:<><h2>Összes: {rows.reduce((n,r)=>n+r.clicks,0)}</h2><a href={'/api/admin/partner-clicks?days='+days}>CSV-export</a>{(['day','partner_id','destination','source'] as const).map((key,i)=>{const data=group(key);const max=Math.max(1,...data.map(x=>x[1]));return <section key={key}><h2>{['Napi bontás','Partnerek','Úti célok','Forrásoldalak'][i]}</h2>{!data.length&&<p>Nincs adat.</p>}{data.map(([label,n])=><div key={label}><span>{label} · {n}</span><div style={{height:10,background:'#e5e7eb',borderRadius:5}}><div style={{height:10,width:(n/max*100)+'%',background:'#16834b',borderRadius:5}}/></div></div>)}</section>;})}</>}</main>;
}
