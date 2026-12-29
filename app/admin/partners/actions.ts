'use server';
import {parsePartner} from './model';
import {authorized} from '../auth';
import {db} from '../db';
import {partnerList} from '../../marketplace-server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function savePartner(f:FormData){
 if(!await authorized())redirect('/admin');
 const key=String(f.get('key')||'');const payload=parsePartner(f);
 if(!partnerList.some(p=>p.id===key)||!payload)redirect('/admin/partners?error=1');
 try{const sql=db();await sql`INSERT INTO travelvia_admin_content(kind,key,payload) VALUES ('partner',${key},${JSON.stringify(payload)}::jsonb) ON CONFLICT(kind,key) DO UPDATE SET payload=excluded.payload`;}catch{redirect('/admin/partners?error=db');}
 revalidatePath('/','layout');redirect('/admin/partners?saved=1');
}
