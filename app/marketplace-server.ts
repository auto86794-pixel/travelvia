import {content} from './admin/db';
import {services} from './marketplace';
export const partnerList=[{id:'booking',name:'Booking.com'},{id:'tripcom',name:'Trip.com'},...services.flatMap(s=>s.partners)];
export async function partnerSettings(id:string){
 const saved=await content('partner',id);const key='TRAVELVIA_PARTNER_'+id.toUpperCase();
 const url=saved?.url??(id==='booking'?process.env.NEXT_PUBLIC_BOOKING_PARTNER_URL:process.env[key+'_URL'])??'';
 const enabled=saved?saved.enabled===true:(id==='booking'?!!url:process.env[key+'_ENABLED']==='true');
 return {url:String(url),enabled,status:String(saved?.status||(enabled?'approved':'not_applied')),note:String(saved?.note||''),applicationDate:String(saved?.applicationDate||''),accountReference:String(saved?.accountReference||'')};
}
export async function activePartner(id:string){const partner=partnerList.find(p=>p.id===id);if(!partner)return null;const saved=await partnerSettings(id);if(!saved.enabled||saved.status!=='approved')return null;try{const url=new URL(saved.url);if(url.protocol!=='https:'||url.username||url.password)return null;return {...partner,url:url.toString()};}catch{return null;}}
