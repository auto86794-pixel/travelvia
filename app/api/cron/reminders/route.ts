import {timingSafeEqual} from 'node:crypto';
import {db} from '../../../admin/db';
import {reminders} from '../../../fiok/emlekeztetok/rules';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET||'',a=Buffer.from(req.headers.get('authorization')||''),b=Buffer.from('Bearer '+secret);
 if(secret.trim().length<32||a.length!==b.length||!timingSafeEqual(a,b))return new Response(null,{status:401});
 const key=process.env.BREVO_API_KEY?.trim(),sender=process.env.TRAVELVIA_MAIL_FROM?.trim(),base=process.env.TRAVELVIA_PUBLIC_URL?.trim()||'';
 if(!key||!sender||!/^https:\/\/(www\.)?travelvia\.hu\/?$/.test(base))return Response.json({error:'mail_config'},{status:503});
 const sql=db(),today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Budapest'}),stop=Date.now()+42000;
 const stats={accepted:0,failed:0,skipped:0,limited:false};
 const rows=await sql`SELECT j.id,j.user_id,j.payload,j.status,u.email,COALESCE((SELECT jsonb_agg(jsonb_build_object('id',b.id,'payload',b.payload,'has_document',EXISTS(SELECT 1 FROM travelvia_documents d WHERE d.booking_id=b.id AND d.user_id=j.user_id))) FROM travelvia_bookings b WHERE b.journey_id=j.id AND b.user_id=j.user_id),'[]'::jsonb) AS bookings FROM travelvia_journeys j JOIN travelvia_users u ON u.id=j.user_id WHERE j.kind='plan' AND j.status<>'completed' AND u.reminder_enabled AND u.email_verified_at IS NOT NULL AND (j.payload->>'end'>=${today} OR EXISTS(SELECT 1 FROM travelvia_bookings b WHERE b.journey_id=j.id AND b.user_id=j.user_id AND (b.payload->>'payment'>=${today} OR b.payload->>'cancel'>=${today}))) ORDER BY j.id`;
 for(const r of rows){
  if(Date.now()>stop||stats.accepted+stats.failed>=40){stats.limited=true;break;}
  const events=reminders(today,{id:String(r.id),payload:r.payload,status:String(r.status)},r.bookings);
  const tasks=await sql`SELECT id,due::text AS day FROM travelvia_checklist WHERE user_id=${r.user_id} AND journey_id=${r.id} AND NOT done AND due BETWEEN ${today}::date AND ${today}::date+1`.catch(()=>{console.error("[travel-reminders] checklist query failed");return [];});
  for(const t of tasks){const day=String(t.day),lead=(Date.parse(day)-Date.parse(today))/86400000;events.push({key:'checklist:'+t.id,day,lead,label:'Utazási ellenőrzőlista – esedékes teendő'});}
  if(!events.length)continue;
  const claimed=[] as typeof events;
  for(const e of events){const ins=await sql`INSERT INTO travelvia_reminder_log(user_id,event_key,due_day,lead,label,status) SELECT id,${e.key},${e.day}::date,${e.lead},${e.label},'pending' FROM travelvia_users WHERE id=${r.user_id} AND reminder_enabled AND email_verified_at IS NOT NULL ON CONFLICT DO NOTHING RETURNING event_key`;if(ins.length)claimed.push(e);else stats.skipped++;}
  if(!claimed.length)continue;
  const link=new URL('/fiok/utazasaim/'+r.id,base).href,settings=new URL('/fiok/emlekeztetok',base).href;
  const lines=claimed.map(e=>`${e.label}: ${e.day} (${e.lead} nap múlva)`);
  let ok=false;try{const send=()=>fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(7000),headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'TravelVia',email:sender},to:[{email:r.email}],subject:'TravelVia – Utazási emlékeztető',textContent:lines.join('\n')+'\nUtazási asszisztens: '+link+'\nÉrtesítések beállítása: '+settings,htmlContent:'<div style="font-family:Arial;max-width:560px;margin:auto"><h1 style="color:#087d62">TravelVia</h1><h2>Utazási emlékeztető</h2><ul>'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul><p><a href="'+link+'">Utazási asszisztens</a></p><p><a href="'+settings+'">Értesítések beállítása</a></p></div>'})});let res=await send();if(res.status===429&&Date.now()+9000<stop){const retry=res.headers.get('retry-after');if(!retry||(/^\d+$/.test(retry)&&Number(retry)<=1)){await new Promise(resolve=>setTimeout(resolve,1000));res=await send();}}ok=res.ok;if(!ok)console.error("[travel-reminders] provider rejected",res.status);}catch{console.error("[travel-reminders] provider request failed");}
  for(const e of claimed)await sql`UPDATE travelvia_reminder_log SET status=${ok?'accepted':'failed'} WHERE user_id=${r.user_id} AND event_key=${e.key} AND due_day=${e.day}::date AND lead=${e.lead}`;
  if(ok)stats.accepted++;else stats.failed++;
 }
 console.info('[travel-reminders]',stats);return Response.json(stats,{headers:{'Cache-Control':'no-store'}});
}
