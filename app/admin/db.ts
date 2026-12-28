import {neon} from '@neondatabase/serverless';
export function db(){const url=process.env.TRAVELVIA_DATABASE_URL;if(!url)throw new Error('Hiányzó adatbázis-kapcsolat');return neon(url);}
export async function content(kind:string,key:string){try{const sql=db();const rows=await sql`SELECT payload FROM travelvia_admin_content WHERE kind=${kind} AND key=${key}`;return rows[0]?.payload||null;}catch{return null;}}
export async function articles(){try{const sql=db();return await sql`SELECT key,payload FROM travelvia_admin_content WHERE kind='article' ORDER BY key`;}catch{return [];}}
