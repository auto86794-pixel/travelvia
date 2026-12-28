import {content} from './admin/db';
import {services} from './marketplace';
export async function activePartner(id:string){const partner=services.flatMap(s=>s.partners).find(p=>p.id===id);if(!partner)return null;const key='TRAVELVIA_PARTNER_'+id.toUpperCase();const saved=await content('partner',id);if(saved?saved.enabled!==true:process.env[key+'_ENABLED']!=='true')return null;try{const url=new URL((saved?saved.url:process.env[key+'_URL'])||'');if(url.protocol!=='https:'||url.username||url.password)return null;return {...partner,url:url.toString()};}catch{return null;}}
