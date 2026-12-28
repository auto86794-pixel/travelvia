import {activePartner} from '../../marketplace-server';
import {db} from '../../admin/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const q=new URL(request.url).searchParams;
 const partner=await activePartner('booking');
 const target=new URL('https://www.booking.com/searchresults.hu.html');
 target.searchParams.set('ss',(q.get('destination')||'').slice(0,150));
 target.searchParams.set('group_adults',String(Math.max(1,Math.min(30,Number(q.get('adults'))||2))));
 const a=q.get('checkin')||'',b=q.get('checkout')||'';
 if(/^\d{4}-\d{2}-\d{2}$/.test(a)&&/^\d{4}-\d{2}-\d{2}$/.test(b)&&b>a){target.searchParams.set('checkin',a);target.searchParams.set('checkout',b);}
 if(partner){try{const sql=db();await sql`INSERT INTO travelvia_partner_clicks(partner_id,day,clicks) VALUES ('booking',(now() AT TIME ZONE 'UTC')::date,1) ON CONFLICT(partner_id,day) DO UPDATE SET clicks=travelvia_partner_clicks.clicks+1`;}catch{console.error('Booking click unavailable');}}
 return new Response(null,{status:303,headers:{Location:partner?.url||target.toString(),'Cache-Control':'no-store'}});
}
