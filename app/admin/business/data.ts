import {db} from '../db';
import {partnerList} from '../../marketplace-server';
import {services} from '../../marketplace';
export const periods=[7,30,90,365];
export function period(value:unknown){return periods.includes(Number(value))?Number(value):30;}
export function category(id:string){return ['booking','tripcom'].includes(id)?'Szállás':services.find(s=>s.partners.some(p=>p.id===id))?.name||'Egyéb';}
export const partnerName=(id:string)=>partnerList.find(p=>p.id===id)?.name||id;
export async function business(days:number){const sql=db();const end=new Date().toISOString().slice(0,10);const start=new Date(Date.parse(end)-(days-1)*86400000).toISOString().slice(0,10);
 const [clicks,dimensions,revenue,trend,searches]=await Promise.all([
 sql`SELECT partner_id,sum(clicks)::text AS total FROM travelvia_partner_clicks WHERE day BETWEEN ${start}::date AND ${end}::date GROUP BY partner_id ORDER BY sum(clicks) DESC`,
 sql`SELECT destination,sum(clicks)::text AS total FROM travelvia_click_dimensions WHERE day BETWEEN ${start}::date AND ${end}::date GROUP BY destination ORDER BY sum(clicks) DESC LIMIT 20`,
 sql`SELECT partner_id,currency,status,sum(amount)::text AS total FROM travelvia_commissions WHERE day BETWEEN ${start}::date AND ${end}::date GROUP BY partner_id,currency,status`,
 sql`SELECT to_char(day,'YYYY-MM') AS month,currency,sum(amount)::text AS total FROM travelvia_commissions WHERE day BETWEEN ${start}::date AND ${end}::date AND status IN ('approved','paid') GROUP BY 1,2 ORDER BY 1,2`,
 sql`SELECT coalesce(sum(requests),0)::text AS total FROM travelvia_search_stats WHERE day BETWEEN ${start}::date AND ${end}::date`]);
 return {start,end,clicks,dimensions,revenue,trend,searches:Number(searches[0]?.total||0)};
}
