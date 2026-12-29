'use server';
import {randomUUID} from 'node:crypto';
import {current} from '../auth';
import {db} from '../../admin/db';
import {validId} from '../journey-model';
import {isISODate} from '../../utazasajanlo/prefill';
import {defaults} from './model';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function changeTask(f:FormData){
 const u=await current();if(!u)redirect('/fiok');
 const s=(k:string)=>String(f.get(k)??'').trim(),j=s('journey'),id=s('id'),op=s('op'),title=s('title'),due=s('due'),priority=s('priority')==='high'?'high':'normal';let ok=false;
 if(validId(j)&&(!id||validId(id)))try{const sql=db();
 if(op==='seed'){for(const name of defaults)await sql`INSERT INTO travelvia_checklist(id,user_id,journey_id,title,seed_key) SELECT ${randomUUID()},${u.id},id,${name},${name} FROM travelvia_journeys WHERE id=${j} AND user_id=${u.id} AND kind='plan' ON CONFLICT (user_id,journey_id,seed_key) DO NOTHING`;ok=true;}
 else if(op==='delete'&&id)ok=(await sql`DELETE FROM travelvia_checklist WHERE id=${id} AND user_id=${u.id} AND journey_id=${j} RETURNING id`).length>0;
 else if(op==='toggle'&&id)ok=(await sql`UPDATE travelvia_checklist SET done=${s('done')==='true'} WHERE id=${id} AND user_id=${u.id} AND journey_id=${j} RETURNING id`).length>0;
 else if(op==='save'&&title&&title.length<=180&&(!due||isISODate(due))){const rows=id?await sql`UPDATE travelvia_checklist SET title=${title},due=${due||null}::date,priority=${priority} WHERE id=${id} AND user_id=${u.id} AND journey_id=${j} RETURNING id`:await sql`INSERT INTO travelvia_checklist(id,user_id,journey_id,title,due,priority) SELECT ${randomUUID()},${u.id},id,${title},${due||null}::date,${priority} FROM travelvia_journeys WHERE id=${j} AND user_id=${u.id} AND kind='plan' AND (SELECT count(*) FROM travelvia_checklist WHERE user_id=${u.id} AND journey_id=${j})<100 RETURNING id`;ok=rows.length>0;}
 }catch{console.error("[travelvia] ellenorzolista database operation failed");}
 revalidatePath('/fiok/naptar');revalidatePath('/fiok/utazasaim/'+j);redirect('/fiok/ellenorzolista?utazas='+encodeURIComponent(j)+'&result='+(ok?'ok':'error'));
}
