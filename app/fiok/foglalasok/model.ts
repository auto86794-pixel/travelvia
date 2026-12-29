import {isISODate} from '../../utazasajanlo/prefill';
export const types={flight:'Repülőjegy',hotel:'Szállás',car:'Autóbérlés',transfer:'Transzfer',insurance:'Biztosítás'};
export const states={planned:'Tervezett',pending:'Fizetésre vár',confirmed:'Visszaigazolt',paid:'Kifizetve',cancelled:'Lemondva'};
export type Booking={id:string;journeyId:string;kind:keyof typeof types;status:keyof typeof states;provider:string;reference:string;amount:number|null;payment:string;cancel:string;url:string};
export function parseBooking(f:FormData){
 const s=(k:string)=>String(f.get(k)??'').trim();
 const kind=s('kind'),status=s('status'),provider=s('provider'),reference=s('reference'),payment=s('payment'),cancel=s('cancel'),url=s('url'),raw=s('amount'),amount=raw===''?null:Number(raw);
 if(!Object.hasOwn(types,kind)||!Object.hasOwn(states,status)||!provider||provider.length>150||reference.length>150||[payment,cancel].some(d=>d&&!isISODate(d))||amount!==null&&(!Number.isSafeInteger(amount)||amount<0||amount>1000000000)||url.length>1000)return null;
 if(url){try{if(new URL(url).protocol!=='https:')return null;}catch{return null;}}
 return {kind:kind as Booking['kind'],status:status as Booking['status'],provider,reference,amount,payment,cancel,url};
}
