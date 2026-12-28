'use server';
import {current} from './auth';
import {db} from '../admin/db';
import {randomUUID} from 'node:crypto';
import {validBudget} from './budget';
import {revalidatePath} from 'next/cache';
export async function saveBudget(id:string|null,payload:unknown){
 const u=await current();if(!u||!validBudget(payload))return {ok:false};
 try{const sql=db();const data=JSON.stringify(payload);const rows=id?await sql`UPDATE travelvia_budgets SET payload=${data}::jsonb,updated_at=now() WHERE id=${id} AND user_id=${u.id} RETURNING id`:await sql`INSERT INTO travelvia_budgets(id,user_id,payload) VALUES(${randomUUID()},${u.id},${data}::jsonb) RETURNING id`;revalidatePath('/fiok');return {ok:!!rows.length,id:rows[0]?.id as string|undefined};}catch{return {ok:false};}
}
export async function removeBudget(id:string){const u=await current();if(!u)return false;try{const sql=db();await sql`DELETE FROM travelvia_budgets WHERE id=${id} AND user_id=${u.id}`;revalidatePath('/fiok');return true;}catch{return false;}}
