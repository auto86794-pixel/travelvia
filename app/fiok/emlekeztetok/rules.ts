import {isISODate} from '../../utazasajanlo/prefill';
export type Reminder={key:string;day:string;lead:number;label:string};
export function reminders(today:string,journey:{id:string;payload:any;status:string},bookings:{id:string;payload:any;has_document:boolean}[]):Reminder[]{
 const result:Reminder[]=[];
 const add=(key:string,day:unknown,leads:number[],label:string)=>{
  if(typeof day!=='string'||!isISODate(day)||!isISODate(today))return;
  const n=(Date.parse(day)-Date.parse(today))/86400000;
  if(leads.includes(n))result.push({key,day,lead:n,label});
 };
 if(journey.status==='completed')return result;
 const p=journey.payload||{};
 const active=bookings.filter(b=>b.payload&&b.payload.status!=='cancelled');
 add(journey.id+':trip',p.start,[7,1],'Közelgő utazás');
 if(active.some(b=>b.payload.kind==='flight'))add(journey.id+':flight',p.start,[1],'Repülőút tervezett indulási napja közeleg');
 if(active.some(b=>b.payload.kind==='hotel'))add(journey.id+':hotel',p.start,[1],'Szállás tervezett érkezési napja közeleg');
 if(active.some(b=>!b.has_document))add(journey.id+':docs',p.start,[3],'Van dokumentum nélküli foglalásod');
 if(!active.some(b=>b.payload.kind==='insurance'&&['confirmed','paid'].includes(b.payload.status)))add(journey.id+':insurance',p.start,[3],'Ellenőrizd az utasbiztosítást');
 for(const b of active){
  if(b.payload.status!=='paid')add(b.id+':payment',b.payload.payment,[7,3,1],'Fizetési határidő');
  add(b.id+':cancel',b.payload.cancel,[3,1],'Lemondási határidő');
 }
 return result;
}
