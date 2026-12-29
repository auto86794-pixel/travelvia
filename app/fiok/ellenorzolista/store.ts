import {db} from '../../admin/db';
import type {Task} from './model';
export async function listTasks(user:string):Promise<Task[]>{const rows=await db()`SELECT t.id,t.journey_id,t.title,t.due::text AS due,t.priority,t.done FROM travelvia_checklist t JOIN travelvia_journeys j ON j.id=t.journey_id AND j.user_id=t.user_id WHERE t.user_id=${user} ORDER BY t.done,t.due NULLS LAST,t.created_at`;return rows.map(r=>({id:String(r.id),journeyId:String(r.journey_id),title:String(r.title),due:r.due?String(r.due):'',priority:r.priority==='high'?'high':'normal',done:!!r.done}));}
