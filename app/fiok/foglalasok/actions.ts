'use server';
import {randomUUID} from 'node:crypto';
import {current} from '../auth';
import {db} from '../../admin/db';
import {validId} from '../journey-model';
import {parseBooking} from './model';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function saveBooking(f:FormData){
 const u=await current();if(!u)redirect('/fiok');
 const id=String(f.get('id')??''),journey=String(f.get('journeyId')??''),data=parseBooking(f);let ok=false;
 if(data&&validId(journey)&&(!id||validId(id))){try{const sql=db();const payload=JSON.stringify(data);const rows=id?await sql`UPDATE travelvia_bookings SET payload=${payload}::jsonb,updated_at=now() WHERE id=${id} AND user_id=${u.id} AND journey_id=${journey} RETURNING id`:await sql`INSERT INTO travelvia_bookings(id,user_id,journey_id,payload) SELECT ${randomUUID()},${u.id},id,${payload}::jsonb FROM travelvia_journeys WHERE id=${journey} AND user_id=${u.id} AND kind='plan' RETURNING id`;ok=rows.length>0;}catch{console.error("[travelvia] foglalasok database operation failed");}}
 revalidatePath('/fiok/naptar');redirect('/fiok/foglalasok?result='+(ok?'saved':'error'));
}
export async function removeBooking(f:FormData){const u=await current();if(!u)redirect('/fiok');const id=String(f.get('id')??'');let ok=false;if(validId(id)){try{ok=(await db()`DELETE FROM travelvia_bookings WHERE id=${id} AND user_id=${u.id} RETURNING id`).length>0;}catch{console.error("[travelvia] foglalasok database operation failed");}}revalidatePath('/fiok/naptar');redirect('/fiok/foglalasok?result='+(ok?'deleted':'error'));}
