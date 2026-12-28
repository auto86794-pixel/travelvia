import {createHmac,timingSafeEqual} from 'node:crypto';
import {cookies} from 'next/headers';
export function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export function configured(){return (process.env.TRAVELVIA_ADMIN_PASSWORD||'').length>=16&&(process.env.TRAVELVIA_ADMIN_SECRET||'').length>=32;}
export function sign(value:string){return createHmac('sha256',process.env.TRAVELVIA_ADMIN_SECRET||'').update(value).digest('hex');}
export async function authorized(){if(!configured())return false;const token=(await cookies()).get('tv_admin')?.value||'';const [expiry,signature]=token.split('.');return Number(expiry)>Date.now()&&equal(signature||'',sign(expiry));}
