'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {authorized,configured,equal,sign} from './auth';
import {db} from './db';
import {services} from '../marketplace';
import destinations from '../destinations.json';
export async function login(form:FormData){if(!configured()||!equal(String(form.get('password')||''),process.env.TRAVELVIA_ADMIN_PASSWORD||''))redirect('/admin?error=1');const expiry=String(Date.now()+8*3600000);(await cookies()).set('tv_admin',expiry+'.'+sign(expiry),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:28800});redirect('/admin');}
export async function logout(){(await cookies()).delete('tv_admin');redirect('/admin');}
export async function save(form:FormData){if(!await authorized())redirect('/admin');const kind=String(form.get('kind')),key=String(form.get('key'));const get=(k:string)=>String(form.get(k)||'').trim();let payload:object;if(kind==='partner'){if(!services.flatMap(s=>s.partners).some(p=>p.id===key))throw new Error('Ismeretlen partner');const url=get('url');if(url){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw new Error('HTTPS link szükséges');}if(get('enabled')==='on'&&!url)throw new Error('Partnerlink szükséges');payload={url,enabled:get('enabled')==='on'};}else if(kind==='destination'){if(!destinations.some(d=>d.slug===key))throw new Error('Ismeretlen úti cél');payload={tip:get('tip').slice(0,4000),seo:get('seo').slice(0,160)};}else if(kind==='article'){if(!/^[a-z0-9-]{1,80}$/.test(key)||!get('title')||!get('body'))throw new Error('Hiányos cikk');payload={title:get('title').slice(0,200),body:get('body').slice(0,30000),published:get('published')==='on'};}else throw new Error('Ismeretlen típus');const sql=db();await sql`INSERT INTO travelvia_admin_content(kind,key,payload) VALUES (${kind},${key},${JSON.stringify(payload)}::jsonb) ON CONFLICT(kind,key) DO UPDATE SET payload=excluded.payload`;revalidatePath('/','layout');redirect('/admin?saved=1');}
