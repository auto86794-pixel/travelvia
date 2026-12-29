import {neon} from '@neondatabase/serverless';
import {activePartner} from '../../../marketplace-server';
import destinations from '../../../destinations.json';
import {services} from '../../../marketplace';
export async function POST(request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; if(request.headers.get('origin')!==new URL(request.url).origin)return new Response('Érvénytelen kérés.',{status:403});
 const partner=await activePartner(slug);if(!partner)return new Response('A partner nem aktív.',{status:404});
 const f=await request.formData();const raw=String(f.get('destination')||'');const destination=destinations.some(d=>d.slug===raw)?raw:'unknown';
 const s=String(f.get('source')||'');const source=(s==='szallas'&&['booking','tripcom'].includes(slug))||services.some(x=>x.slug===s&&x.partners.some(p=>p.id===slug))?s:'unknown';
 const t=String(f.get('token')||'');const token=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(t)?t:crypto.randomUUID();
 const db=process.env.TRAVELVIA_DATABASE_URL;if(db){try{const sql=neon(db);await sql`WITH accepted AS (INSERT INTO public.travelvia_click_tokens(token) VALUES (${token}::uuid) ON CONFLICT DO NOTHING RETURNING token), total AS (INSERT INTO public.travelvia_partner_clicks(partner_id,day,clicks) SELECT ${slug},(now() AT TIME ZONE 'UTC')::date,1 FROM accepted ON CONFLICT(partner_id,day) DO UPDATE SET clicks=travelvia_partner_clicks.clicks+1) INSERT INTO public.travelvia_click_dimensions(partner_id,day,destination,source,clicks) SELECT ${slug},(now() AT TIME ZONE 'UTC')::date,${destination},${source},1 FROM accepted ON CONFLICT(partner_id,day,destination,source) DO UPDATE SET clicks=travelvia_click_dimensions.clicks+1`;await sql`DELETE FROM public.travelvia_click_tokens WHERE created_at < now()-interval '1 day'`;}catch{console.error('Partner click count unavailable');}}
 return Response.redirect(partner.url,303);
}
