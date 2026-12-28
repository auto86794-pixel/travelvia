'use server';
import {authorized} from '../auth';
import {db} from '../db';
import {sendAccountLink} from '../../fiok/mail';
export type Result={lines:string[]};
export async function diagnose(_prev:Result, form:FormData):Promise<Result>{
 if(!await authorized())return {lines:['Nincs admin jogosultság.']};
 const lines:string[]=[]; const key=process.env.BREVO_API_KEY?.trim(), sender=process.env.TRAVELVIA_MAIL_FROM?.trim(), origin=process.env.TRAVELVIA_PUBLIC_URL?.trim();
 const valid=(s:string)=>s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
 lines.push('BREVO_API_KEY: '+(key?'beállítva':'HIÁNYZIK'),'TRAVELVIA_MAIL_FROM: '+(sender&&valid(sender)?sender:'hiányzik vagy hibás'));
 try{lines.push('Publikus URL: '+(new URL(origin||'').protocol==='https:'?'HTTPS rendben':'hibás protokoll'));}catch{lines.push('Publikus URL: hiányzik vagy hibás');}
 try{const sql=db();await sql`SELECT 1 FROM travelvia_account_tokens_242 LIMIT 1`;lines.push('Neon és tokentábla: elérhető');}catch{lines.push('Neon vagy tokentábla: hiba');}
 if(!key||!sender||!valid(sender))return {lines};
 const recipient=String(form.get('recipient')||'').trim();
 if(!valid(recipient)){lines.push('Érvényes címzett szükséges a küldési teszthez.');return {lines};}
 if(form.get('activation')==='1'){try{const sql=db();const rows=await sql`SELECT id,email,email_verified_at FROM travelvia_users WHERE lower(trim(email))=${recipient.toLowerCase()}`;if(rows.length!==1||rows[0].email_verified_at)return {lines:[...lines,'Nem található egyetlen aktiválatlan fiók ezen a címen.']};await sendAccountLink(rows[0].id,rows[0].email,'verify');return {lines:[...lines,'Aktiváló token létrehozva; Brevo elfogadta az aktiváló levelet.']};}catch(e){const msg=e instanceof Error?e.message:'';const allowed=['Mail configuration missing','Invalid sender','HTTPS required','Token insert failed','Mail request failed','Mail delivery failed'];return {lines:[...lines,'Aktiválási hiba: '+(allowed.includes(msg)?msg:'Adatbázis vagy egyéb hiba')]};}}
 try{const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'TravelVia',email:sender},to:[{email:recipient}],subject:'TravelVia – diagnosztikai teszt',textContent:'A TravelVia tranzakciós levélküldés tesztje.'})});
 const body=await response.json().catch(()=>null);const known=['unauthorized','permission_denied','invalid_parameter','missing_parameter','not_enough_credits','document_not_found','duplicate_parameter','method_not_allowed','out_of_range','account_under_validation'];
 lines.push('Brevo HTTP: '+response.status, response.ok?'A Brevo elfogadta a küldést; a kézbesítést külön ellenőrizd.':'Brevo hibakód: '+(known.includes(body?.code)?body.code:'ismeretlen'));
 }catch{lines.push('Brevo: hálózati hiba vagy időtúllépés.');}return {lines};
}
