'use server';
import {randomUUID} from 'node:crypto';
import {current} from '../auth';
import {db} from '../../admin/db';
import {validId} from '../journey-model';
import {detectMime} from './store';
import {redirect} from 'next/navigation';
export async function uploadDocument(f:FormData){const u=await current();if(!u)redirect('/fiok');const booking=String(f.get('booking')??''),file=f.get('file');let ok=false;if(validId(booking)&&file instanceof File&&file.size>0&&file.size<=2097152){try{const bytes=Buffer.from(await file.arrayBuffer()),mime=detectMime(bytes),name=file.name.replace(/[\x00-\x1f\x7f/\\]/g,'_').slice(0,180);if(mime&&name){const sql=db();const rows=await sql`INSERT INTO travelvia_documents(id,booking_id,user_id,name,mime,data) SELECT ${randomUUID()},b.id,b.user_id,${name},${mime},decode(${bytes.toString('base64')},'base64') FROM travelvia_bookings b JOIN travelvia_journeys j ON j.id=b.journey_id AND j.user_id=b.user_id WHERE b.id=${booking} AND b.user_id=${u.id} AND (SELECT count(*) FROM travelvia_documents WHERE user_id=${u.id})<20 RETURNING id`;ok=rows.length>0;}}catch{console.error("[travelvia] dokumentumok database operation failed");}}redirect('/fiok/dokumentumok?result='+(ok?'saved':'error'));}
export async function deleteDocument(f:FormData){const u=await current();if(!u)redirect('/fiok');const id=String(f.get('id')??'');let ok=false;if(validId(id)){try{ok=(await db()`DELETE FROM travelvia_documents WHERE id=${id} AND user_id=${u.id} RETURNING id`).length>0;}catch{console.error("[travelvia] dokumentumok database operation failed");}}redirect('/fiok/dokumentumok?result='+(ok?'deleted':'error'));}
