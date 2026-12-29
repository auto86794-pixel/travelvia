'use server';
import {authorized} from '../auth';
import {db} from '../db';
import {redirect} from 'next/navigation';
import {partnerList} from '../../marketplace-server';
export async function saveCommission(f:FormData){
 if(!await authorized())redirect('/admin');
 const get=(k:string)=>String(f.get(k)||'').trim();
 const partner=get('partner'),ref=get('reference'),day=get('day'),currency=get('currency'),status=get('status'),amount=get('amount');
 if(!partnerList.map(p=>p.id).includes(partner)||!ref||ref.length>120||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||!['HUF','EUR','USD'].includes(currency)||!['pending','approved','paid','rejected'].includes(status)||!/^\d{1,10}(\.\d{1,2})?$/.test(amount))redirect('/admin/analytics?error=1');
 try{const sql=db();await sql`INSERT INTO travelvia_commissions(partner_id,reference,day,currency,status,amount) VALUES (${partner},${ref},${day}::date,${currency},${status},${amount}::numeric) ON CONFLICT(partner_id,reference) DO UPDATE SET day=excluded.day,currency=excluded.currency,status=excluded.status,amount=excluded.amount`;}catch{redirect('/admin/analytics?error=db');}
 redirect('/admin/analytics?saved=1');
}
