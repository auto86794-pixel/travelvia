import {randomBytes} from 'node:crypto';
import {db} from '../admin/db';
import {digest} from './auth';
export async function sendAccountLink(id:string,email:string,purpose:'verify'|'reset'){
 const key=process.env.BREVO_API_KEY, sender=process.env.TRAVELVIA_MAIL_FROM, origin=process.env.TRAVELVIA_PUBLIC_URL;
 if(!key||!sender||!origin)throw new Error('Mail configuration missing');
 const url=new URL('/fiok/biztonsag',origin);if(url.protocol!=='https:')throw new Error('HTTPS required');
 const token=randomBytes(32).toString('hex'), sql=db();
 await sql`INSERT INTO travelvia_account_tokens_242(token_hash,user_id,purpose,expires_at) VALUES (${digest(token)},${id},${purpose},now()+interval '1 hour')`;
 url.searchParams.set('token',token);url.searchParams.set('purpose',purpose);
 const title=purpose==='verify'?'E-mail-cím megerősítése':'Jelszó visszaállítása';
 const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'TravelVia',email:sender},to:[{email}],subject:title+' – TravelVia',htmlContent:`<div style="font-family:Arial;max-width:560px;margin:auto"><h1 style="color:#087d62">TravelVia</h1><h2>${title}</h2><p>A folytatáshoz kattints az alábbi linkre. A link egy óráig érvényes.</p><p><a style="background:#087d62;color:white;padding:12px;display:inline-block" href="${url.toString().replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${title}</a></p><p>Ha nem te kérted, hagyd figyelmen kívül ezt az üzenetet.</p></div>`})});
 if(!response.ok){await sql`DELETE FROM travelvia_account_tokens_242 WHERE token_hash=${digest(token)}`;throw new Error('Mail delivery failed');}
}
