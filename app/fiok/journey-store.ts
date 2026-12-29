import {randomUUID} from 'node:crypto';
import {parseJourneyRow,type JourneyRecord,type JourneyStatus,type Actual,type SavedComparison,validId,validRevision} from './journey-model';
import type {Plan} from '../utazastervezo/model';
// All queries bind the authenticated user's ID from the server session, never from client input.
export type JourneySql=(strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,unknown>[]>;
export async function listJourneys(sql:JourneySql,user:string){const rows=await sql`SELECT id,kind,payload,status,actual,revision,updated_at::text AS updated FROM travelvia_journeys WHERE user_id=${user} ORDER BY updated_at DESC LIMIT 100`;return rows.map(parseJourneyRow).filter((x):x is JourneyRecord=>x!==null);}
export async function readJourney(sql:JourneySql,user:string,id:string){if(!validId(id))return null;const rows=await sql`SELECT id,kind,payload,status,actual,revision,updated_at::text AS updated FROM travelvia_journeys WHERE id=${id} AND user_id=${user}`;return parseJourneyRow(rows[0]);}
export async function writeJourney(sql:JourneySql,user:string,kind:'plan'|'comparison',payload:Plan|SavedComparison,id:string|null,revision:number|null){
 const data=JSON.stringify(payload);
 if(id!==null){if(!validId(id)||!validRevision(revision))return null;const rows=await sql`UPDATE travelvia_journeys SET payload=${data}::jsonb,revision=revision+1,updated_at=now() WHERE id=${id} AND user_id=${user} AND kind=${kind} AND revision=${revision} RETURNING id,kind,payload,status,actual,revision,updated_at::text AS updated`;return parseJourneyRow(rows[0]);}
 const rows=await sql`INSERT INTO travelvia_journeys(id,user_id,kind,payload) SELECT ${randomUUID()},${user},${kind},${data}::jsonb WHERE (SELECT count(*) FROM travelvia_journeys WHERE user_id=${user})<100 RETURNING id,kind,payload,status,actual,revision,updated_at::text AS updated`;
 return parseJourneyRow(rows[0]);
}
export async function writeJourneyMeta(sql:JourneySql,user:string,id:string,revision:number,status:JourneyStatus,actual:Actual,checked:string[]){
 if(!validId(id)||!validRevision(revision))return null;
 const rows=await sql`UPDATE travelvia_journeys SET status=${status},actual=${JSON.stringify(actual)}::jsonb,payload=jsonb_set(payload,'{checked}',${JSON.stringify(checked)}::jsonb),revision=revision+1,updated_at=now() WHERE id=${id} AND user_id=${user} AND kind='plan' AND revision=${revision} RETURNING id,kind,payload,status,actual,revision,updated_at::text AS updated`;
 return parseJourneyRow(rows[0]);
}
export async function deleteJourney(sql:JourneySql,user:string,id:string,revision:number){if(!validId(id)||!validRevision(revision))return false;const rows=await sql`DELETE FROM travelvia_journeys WHERE id=${id} AND user_id=${user} AND revision=${revision} RETURNING id`;return !!rows.length;}
