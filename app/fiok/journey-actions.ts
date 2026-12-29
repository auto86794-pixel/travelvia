'use server';
import {current} from './auth';
import {db} from '../admin/db';
import {revalidatePath} from 'next/cache';
import destinations from '../destinations.json';
import {parseCloudPlan,parseComparison,parseActual,parseChecked,validId,validRevision,validStatus,type JourneyResult} from './journey-model';
import {readJourney,writeJourney,writeJourneyMeta,deleteJourney,type JourneySql} from './journey-store';
const sqlClient=()=>db() as unknown as JourneySql;
function refreshed(){revalidatePath('/fiok');revalidatePath('/fiok/utazasaim');}
export async function loadJourney(id:unknown):Promise<JourneyResult>{
 if(!validId(id))return {ok:false,reason:'invalid'};
 try{const u=await current();if(!u)return {ok:false,reason:'auth'};const record=await readJourney(sqlClient(),String(u.id),id);return record?{ok:true,record}:{ok:false,reason:'missing'};}catch{return {ok:false,reason:'unavailable'};}
}
export async function saveJourney(kind:unknown,payload:unknown,id:unknown=null,revision:unknown=null):Promise<JourneyResult>{
 if(kind!=='plan'&&kind!=='comparison'||id!==null&&(!validId(id)||!validRevision(revision))||id===null&&revision!==null)return {ok:false,reason:'invalid'};
 // Validate before hitting the database, but authenticate every actual operation.
 const data=kind==='plan'?parseCloudPlan(payload):parseComparison(payload);if(!data)return {ok:false,reason:'invalid'};
 try{const u=await current();if(!u)return {ok:false,reason:'auth'};const record=await writeJourney(sqlClient(),String(u.id),kind,data,id as string|null,revision as number|null);if(!record)return {ok:false,reason:id?'conflict':'limit'};refreshed();return {ok:true,record};}catch{return {ok:false,reason:'unavailable'};}
}
export async function saveJourneyMeta(id:unknown,revision:unknown,status:unknown,actual:unknown,checked:unknown):Promise<JourneyResult>{
 const expenses=parseActual(actual),checks=parseChecked(checked);if(!validId(id)||!validRevision(revision)||!validStatus(status)||!expenses||!checks)return {ok:false,reason:'invalid'};
 try{const u=await current();if(!u)return {ok:false,reason:'auth'};const record=await writeJourneyMeta(sqlClient(),String(u.id),id,revision,status,expenses,checks);if(!record)return {ok:false,reason:'conflict'};refreshed();return {ok:true,record};}catch{return {ok:false,reason:'unavailable'};}
}
export async function removeJourney(id:unknown,revision:unknown):Promise<{ok:boolean;reason?:'auth'|'invalid'|'conflict'|'unavailable'}>{
 if(!validId(id)||!validRevision(revision))return {ok:false,reason:'invalid'};
 try{const u=await current();if(!u)return {ok:false,reason:'auth'};const ok=await deleteJourney(sqlClient(),String(u.id),id,revision);if(!ok)return {ok:false,reason:'conflict'};refreshed();return {ok:true};}catch{return {ok:false,reason:'unavailable'};}
}
export async function saveFavorite(slug:unknown,remove=false):Promise<{ok:boolean;reason?:'auth'|'invalid'|'unavailable'}>{
 if(typeof slug!=='string'||typeof remove!=='boolean'||!destinations.some(d=>d.slug===slug))return {ok:false,reason:'invalid'};
 try{const u=await current();if(!u)return {ok:false,reason:'auth'};const sql=db();if(remove)await sql`DELETE FROM travelvia_favorites WHERE user_id=${u.id} AND slug=${slug}`;else await sql`INSERT INTO travelvia_favorites(user_id,slug) VALUES(${u.id},${slug}) ON CONFLICT DO NOTHING`;refreshed();return {ok:true};}catch{return {ok:false,reason:'unavailable'};}
}
