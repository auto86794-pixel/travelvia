import {calculatePackages,destination,initialPlan,maxAmount,packages,restorePlan,tasks,tripLength,validPlan,type Plan} from '../utazastervezo/model';
import {publicStyles,recommendPublic,validateAdvisor,type AdvisorProfile,type Draft} from '../utazasajanlo/recommend';
import {isISODate} from '../utazasajanlo/prefill';
export const statuses={planning:'Tervezés alatt',booked:'Lefoglalva',completed:'Befejezve'} as const;
export type JourneyStatus=keyof typeof statuses;
export const expenseParts=[{id:'transport',name:'Oda-vissza utazás'},{id:'hotel',name:'Szállás'},{id:'meals',name:'Étkezés'},{id:'sights',name:'Programok'},{id:'local',name:'Helyi közlekedés'}] as const;
export type ExpenseId=typeof expenseParts[number]['id'];
export type Actual=Record<ExpenseId,number|null>;
export const emptyActual:Actual={transport:null,hotel:null,meals:null,sights:null,local:null};
export type SavedComparison={profile:AdvisorProfile;slugs:string[]};
export type JourneyRecord={id:string;revision:number;status:JourneyStatus;actual:Actual;updated:string}&({kind:'plan';payload:Plan}|{kind:'comparison';payload:SavedComparison});
export type JourneyResult={ok:true;record:JourneyRecord}|{ok:false;reason:'auth'|'invalid'|'missing'|'conflict'|'unavailable'|'limit'};
export const journeyMessage=(reason:Extract<JourneyResult,{ok:false}>['reason'])=>reason==='auth'?'A felhőmentéshez lépj be a My TravelVia fiókodba.':reason==='conflict'?'A mentett terv időközben változott. Nyisd meg újra a legfrissebb változatot.':reason==='missing'?'A mentett elem nem érhető el.':reason==='limit'?'Legfeljebb 100 mentett terv és összehasonlítás tárolható.':reason==='invalid'?'Ellenőrizd a megadott adatokat.':'A felhőmentés jelenleg nem érhető el. Próbáld később.';
export const validId=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
export const validRevision=(x:unknown):x is number=>typeof x==='number'&&Number.isInteger(x)&&x>=1&&x<2147483647;
export const validStatus=(x:unknown):x is JourneyStatus=>typeof x==='string'&&Object.hasOwn(statuses,x);
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const amount=(x:unknown):x is number|null=>x===null||typeof x==='number'&&Number.isSafeInteger(x)&&x>=0&&x<=maxAmount;
export function parseActual(v:unknown):Actual|null{if(!obj(v))return null;const out={...emptyActual};for(const {id} of expenseParts){const x=v[id];if(x===undefined)continue;if(!amount(x))return null;out[id]=x;}return out;}
export function parseChecked(v:unknown):string[]|null{if(!Array.isArray(v)||v.length>tasks.length||v.some(x=>typeof x!=='string'||!tasks.includes(x)))return null;return [...new Set(v)];}
// Do not accept the restore helper's default substitutions for invalid cloud writes.
export function parseCloudPlan(v:unknown):Plan|null{
 if(!obj(v))return null;const p=restorePlan(v);if(!p||!validPlan(p))return null;
 for(const field of ['slug','origin','start','end','people','rate','level','budget','transport','transportSource'] as const)if(v[field]!==p[field])return null;
 if(!packages.some(x=>x.id===p.level)||!obj(v.notes)||!parseChecked(v.checked))return null;
 if(Object.keys(v.notes).length>31)return null;
 const notes:Record<string,string>={};for(const [date,val] of Object.entries(v.notes)){if(!isISODate(date)||date<p.start||date>p.end||typeof val!=='string'||val.length>2000)return null;notes[date]=val;}
 return {...p,notes,checked:parseChecked(v.checked)!};
}
export function parseComparison(v:unknown):SavedComparison|null{
 if(!obj(v)||!obj(v.profile)||!Array.isArray(v.slugs)||v.slugs.length<2||v.slugs.length>3)return null;
 const x=v.profile;const p={origin:x.origin,start:x.start,end:x.end,people:x.people,budget:x.budget,rate:x.rate,style:x.style,reserve:x.reserve,preferredCountry:x.preferredCountry} as AdvisorProfile;
 if(typeof p.start!=='string'||!isISODate(p.start)||typeof p.end!=='string'||!isISODate(p.end)||!publicStyles.includes(p.style)||!validateAdvisor(p,p.start))return null;
 const rows=recommendPublic(p);const slugs=v.slugs;
 if(slugs.some(s=>typeof s!=='string'||!rows.some(r=>r.d.slug===s))||new Set(slugs).size!==slugs.length)return null;
 return {profile:p,slugs:slugs as string[]};
}
export function draftFromComparison(p:AdvisorProfile):Draft{return {origin:p.origin,start:p.start,end:p.end,people:String(p.people),budget:String(p.budget),rate:String(p.rate),style:p.style,preferredCountry:p.preferredCountry,reserve:p.reserve===null?'':String(p.reserve)};}
export function parseJourneyRow(v:unknown):JourneyRecord|null{
 if(!obj(v)||!validId(v.id)||!validRevision(v.revision)||!validStatus(v.status))return null;
 const actual=parseActual(v.actual);if(!actual)return null;
 const base={id:v.id,revision:v.revision,status:v.status,actual,updated:typeof v.updated==='string'?v.updated:''};
 if(v.kind==='plan'){const payload=parseCloudPlan(v.payload);return payload?{...base,kind:'plan',payload}:null;}
 if(v.kind==='comparison'){const payload=parseComparison(v.payload);return payload?{...base,kind:'comparison',payload}:null;}
 return null;
}
export function countdown(p:Plan,status:JourneyStatus,today:string){if(status==='completed')return 'Befejezve';const days=(Date.parse(p.start)-Date.parse(today))/86400000;if(days>0)return `${days} nap az indulásig`;if(days===0)return 'Ma indul';if(p.end>=today)return 'Utazás folyamatban';return 'Az utazási időszak elmúlt';}
export function expenseSummary(p:Plan,actual:Actual){
 const estimate=calculatePackages(p).find(x=>x.id===p.level);if(!estimate)return null;
 const planned:Actual={transport:p.transport,hotel:0,meals:0,sights:0,local:0};for(const row of estimate.breakdown)planned[row.id]=row.amount;
 const known=expenseParts.filter(x=>actual[x.id]!==null).length;
 const spent=expenseParts.reduce((s,x)=>s+(actual[x.id]??0),0);
 const complete=known===expenseParts.length;
 return {planned,plannedTotal:estimate.total,local:estimate.local,spent,known,complete,difference:complete&&estimate.total!==null?estimate.total-spent:null};
}
