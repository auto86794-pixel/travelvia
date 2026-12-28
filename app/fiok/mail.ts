import {randomBytes} from 'node:crypto';
import {db} from '../admin/db';
import {digest} from './auth';
export async function sendAccountLink(id:string,email:string,purpose:'verify'|'reset'){
 const key=process.env.BREVO_API_KEY?.trim(), sender=process.env.TRAVELVIA_MAIL_FROM?.trim(), origin=process.env.TRAVELVIA_PUBLIC_URL?.trim();
 const missing=[!key&&'BREVO_API_KEY',!sender&&'TRAVELVIA_MAIL_FROM',!origin&&'TRAVELVIA_PUBLIC_URL'].filter(Boolean);
 if(!key||!sender||!origin){console.error('[account-mail] missing configuration', {purpose,missing});throw new Error('Mail configuration missing');}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender)){console.error('[account-mail] invalid sender format',{purpose});throw new Error('Invalid sender');}
 let url:URL;try{url=new URL('/fiok/biztonsag',origin);if(url.protocol!=='https:')throw new Error();}catch{console.error('[account-mail] invalid public URL',{purpose});throw new Error('HTTPS required');}
 const token=randomBytes(32).toString('hex'), sql=db();
 try{await sql`INSERT INTO travelvia_account_tokens_242(token_hash,user_id,purpose,expires_at) VALUES (${digest(token)},${id},${purpose},now()+interval '1 hour')`;}catch{console.error('[account-mail] token insert failed',{purpose});throw new Error('Token insert failed');}
 console.info('[account-mail] token created',{purpose});
 url.searchParams.set('token',token);url.searchParams.set('purpose',purpose);
 const title=purpose==='verify'?'E-mail-cím megerősítése':'Jelszó visszaállítása';
 let response:Response;try{response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'TravelVia',email:sender},to:[{email}],subject:title+' – TravelVia',textContent:`${title} – TravelVia\n${url.toString()}\nA link egy óráig érvényes.`,htmlContent:`<div style="font-family:Arial;max-width:560px;margin:auto"><h1 style="color:#087d62">TravelVia</h1><h2>${title}</h2><p>A folytatáshoz kattints az alábbi linkre. A link egy óráig érvényes.</p><p><a style="background:#087d62;color:white;padding:12px;display:inline-block" href="${url.toString().replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${title}</a></p><p>Ha nem te kérted, hagyd figyelmen kívül ezt az üzenetet.</p></div>`})});}catch{console.error('[account-mail] Brevo network failure or timeout',{purpose});throw new Error('Mail request failed');}
 if(!response.ok){
  const body=await response.json().catch(()=>null);
  const known=['unauthorized','permission_denied','invalid_parameter','missing_parameter','not_enough_credits','document_not_found','duplicate_parameter','method_not_allowed','out_of_range','account_under_validation'];
  const code=typeof body?.code==='string'&&known.includes(body.code)?body.code:'unknown';
  console.error('[account-mail] Brevo rejected request',{purpose,status:response.status,code});
  try{await sql`DELETE FROM travelvia_account_tokens_242 WHERE token_hash=${digest(token)}`;}catch{console.error('[account-mail] token cleanup failed',{purpose});}
  throw new Error('Mail delivery failed');
 }
 console.info('[account-mail] Brevo accepted request',{purpose,status:response.status});
}
