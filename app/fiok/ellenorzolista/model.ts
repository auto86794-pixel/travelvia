import type {Booking} from '../foglalasok/model';
export type Task={id:string;title:string;due:string;priority:'normal'|'high';done:boolean;journeyId:string};
export function automatic(bookings:Booking[],documentIds:string[]|null){
 const active=bookings.filter(b=>b.status!=='cancelled');
 const confirmed=(kind:string)=>active.some(b=>b.kind===kind&&['confirmed','paid'].includes(b.status));
 return [{title:'Repülőjegy visszaigazolása (ha repülővel utazol)',done:confirmed('flight')},{title:'Szállás visszaigazolása (ha szükséges)',done:confirmed('hotel')},{title:'Utasbiztosítás visszaigazolása',done:confirmed('insurance')},{title:'Aktív foglalások dokumentumai',done:documentIds!==null&&active.length>0&&active.every(b=>documentIds.includes(b.id))}];
}
export const defaults=['Úti okmányok érvényességének ellenőrzése','Poggyász előkészítése','Helyi közlekedés megszervezése','Online check-in ellenőrzése (ha szükséges)'];
export function progress(tasks:{done:boolean}[]){return tasks.length?Math.round(tasks.filter(t=>t.done).length/tasks.length*100):0;}
