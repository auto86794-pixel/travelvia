import {current} from '../auth';
import {db} from '../../admin/db';
import {EditorialNav,SiteFooter} from '../../Editorial';
import {saveReminder} from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Utazási emlékeztetők | My TravelVia',robots:{index:false,follow:false}};
export default async function Page(){
 const u=await current();let enabled=false,ready=false,logs:any[]=[];
 if(u)try{const sql=db();const [r]=await sql`SELECT reminder_enabled FROM travelvia_users WHERE id=${u.id}`;enabled=!!r?.reminder_enabled;logs=await sql`SELECT label,due_day::text AS day,lead,status FROM travelvia_reminder_log WHERE user_id=${u.id} ORDER BY created_at DESC LIMIT 30`;ready=true;}catch{}
 return <><EditorialNav/><main className="wrap editorial tv-journey-page"><a href="/fiok">← My TravelVia</a><h1>Utazási emlékeztetők</h1><p>Napi e-mailes ellenőrzés a mentett utazások és foglalások alapján. A szolgáltató pontos időpontjait mindig ellenőrizd.</p>{ready?<><section className="planner-card"><form action={saveReminder}><label><input type="checkbox" name="enabled" defaultChecked={enabled}/> Utazási e-mailes emlékeztetők engedélyezése</label><p>Fizetés, lemondás, indulás, szállás, dokumentumok és biztosítás.</p><button className="tv-advisor-submit">Beállítás mentése</button></form></section><section className="planner-card"><h2>Kiküldési napló</h2>{logs.length?logs.map((r,i)=><p key={i}>{r.label} · {r.day} · {r.lead} nappal előtte · {r.status==='accepted'?'Szolgáltató átvette':r.status==='failed'?'Sikertelen':'Feldolgozás alatt / bizonytalan'}</p>):<p>Még nincs kiküldési esemény.</p>}</section></>:<p>{u?'Az adatbázis-bővítés szükséges.':'Belépés szükséges.'}</p>}</main><SiteFooter/></>;
}
