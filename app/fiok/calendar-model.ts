import {dailyPlan,destination,type Plan} from '../utazastervezo/model';
import {isISODate} from '../utazasajanlo/prefill';
import {travelTasks,travelPhase,type PlanRecord} from './journey-assistant';
import {statuses} from './journey-model';

export const calendarKinds=['trip','task','program'] as const;
export type CalendarKind=typeof calendarKinds[number];
export const calendarLabels:Record<CalendarKind,string>={trip:'Utazás',task:'Teendő',program:'Napi program'};
export type CalendarEvent={uid:string;journeyId:string;kind:CalendarKind;title:string;description:string;start:string;end:string;location:string;revision:number;overdue:boolean;alarmEligible:boolean;completed:boolean};
export type CalendarScope='upcoming'|'month'|'all';
const DAY=86400000;
export const validCalendarDate=(d:string)=>isISODate(d)&&!d.startsWith('0000-');
export function calendarAddDays(d:string,n:number):string|null{
 if(!validCalendarDate(d)||!Number.isInteger(n))return null;
 const x=new Date(Date.parse(d)+n*DAY);
 if(!Number.isFinite(x.valueOf()))return null;
 const result=x.toISOString().slice(0,10);
 return validCalendarDate(result)?result:null;
}
export function monthBounds(month:string){
 if(!/^\d{4}-\d{2}$/.test(month)||!validCalendarDate(month+'-01'))throw new Error('Invalid calendar month');
 const start=month+'-01',last=new Date(Date.parse(start));last.setUTCMonth(last.getUTCMonth()+1,0);
 return {start,end:last.toISOString().slice(0,10)};
}
export function shiftMonth(month:string,n:number){
 monthBounds(month);
 if(!Number.isInteger(n))return month;
 const [y,m]=month.split('-').map(Number);
 const index=Math.max(12,Math.min(9999*12+11,y*12+m-1+n));
 return String(Math.floor(index/12)).padStart(4,'0')+'-'+String(index%12+1).padStart(2,'0');
}
export function monthCells(month:string){
 const {start}=monthBounds(month),offset=(new Date(Date.parse(start)).getUTCDay()+6)%7;
 return Array.from({length:42},(_,i)=>calendarAddDays(start,i-offset));
}
export function overlaps(event:Pick<CalendarEvent,'start'|'end'>,start:string,end:string){return event.start<=end&&event.end>=start;}
export function calendarEvents(records:PlanRecord[],today:string):CalendarEvent[]{
 const events:CalendarEvent[]=[];
 for(const record of records){
  const p:Plan=record.payload,d=destination(p.slug),phase=travelPhase(p,record.status,today);
  const closed=phase==='completed'||phase==='returned';
  const base={journeyId:record.id,location:d.name+', '+d.country,revision:record.revision,completed:record.status==='completed'};
  const append=(kind:CalendarKind,key:string,title:string,description:string,start:string,end:string,overdue=false)=>{
    // A non-inclusive end date must also be representable in iCalendar.
    if(!validCalendarDate(start)||!validCalendarDate(end)||start>end||!calendarAddDays(end,1))return;
    events.push({...base,uid:'travelvia-'+record.id+'-'+key+'@travelvia.invalid',kind,title,description,start,end,overdue,alarmEligible:!closed&&kind!=='program'&&start>today});
  };
  append('trip','trip',d.name+' – utazás',statuses[record.status]+' · '+p.people+' fő. Tervezett utazási időszak, nem foglalási visszaigazolás.',p.start,p.end);
  // Only active, unfinished tasks are reminders. Their original suggested
  // dates are kept, even if overdue. Completed/returned trips stay historical.
  if(!closed)travelTasks(p,record.status,today).forEach((task,i)=>{
    if(task.state==='done'||task.state==='unmarked')return;
    append('task','task-'+i,d.name+' – '+task.task,task.description+'\nJavasolt emlékeztető, nem hivatalos határidő.',task.due,task.due,task.state==='overdue');
  });
  for(const day of dailyPlan(p))append('program','day-'+day.day,d.name+' – '+day.day+'. nap',day.text||'Nincs megadott program.',day.date,day.date);
 }
 const priority:Record<CalendarKind,number>={trip:0,task:1,program:2};
 return events.sort((a,b)=>a.start.localeCompare(b.start)||priority[a.kind]-priority[b.kind]||a.title.localeCompare(b.title,'hu')||a.uid.localeCompare(b.uid));
}
export function filterCalendar(events:CalendarEvent[],journeyId:string,kinds:CalendarKind[]){
 return events.filter(e=>(journeyId==='all'||e.journeyId===journeyId)&&kinds.includes(e.kind));
}
export function eventsForScope(events:CalendarEvent[],scope:CalendarScope,month:string,today:string){
 if(scope==='all')return events.slice();
 if(scope==='upcoming')return events.filter(e=>e.end>=today);
 const {start,end}=monthBounds(month);return events.filter(e=>overlaps(e,start,end));
}
export function eventsOnDate(events:CalendarEvent[],date:string){return events.filter(e=>overlaps(e,date,date));}
export function calendarAgenda(events:CalendarEvent[],month:string,selectedDay:string|null){
 if(selectedDay)return eventsOnDate(events,selectedDay).map(event=>({date:selectedDay,event}));
 const {start,end}=monthBounds(month);
 return events.filter(e=>overlaps(e,start,end)).map(event=>({date:event.start<start?start:event.start,event})).sort((a,b)=>a.date.localeCompare(b.date)||a.event.start.localeCompare(b.event.start));
}
