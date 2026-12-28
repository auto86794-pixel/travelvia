'use server';
import {authorized} from '../auth';
import {db} from '../db';
import {partnerList} from '../../marketplace-server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function savePartner(f:FormData){
 if(!await authorized())redirect('/admin');
 const get=(k:string)=>String(f.get(k)||'').trim();const key=get('key'),status=get('status'),url=get('url'),note=get('note').slice(0,1000),enabled=get('enabled')==='on';
 if(!partnerList.some(p=>p.id===key)||!['not_applied','pending','approved','rejected'].includes(status)||url.length>4000||enabled&&(status!=='approved'||!url))redirect('/admin/partners?error=1');
 if(url){try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw Error();}catch{redirect('/admin/partners?error=1');}}
 const sql=db();await sql`INSERT INTO travelvia_admin_content(kind,key,payload) VALUES ('partner',${key},${JSON.stringify({status,url,note,enabled})}::jsonb) ON CONFLICT(kind,key) DO UPDATE SET payload=excluded.payload`;
 revalidatePath('/','layout');redirect('/admin/partners?saved=1');
}
