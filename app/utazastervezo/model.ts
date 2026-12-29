import destinations from '../destinations.json';
import {codes} from '../fiok/codes';
import {airports} from '../fiok/ranking';
import {addDays,isISODate,readPlannerPrefill,validSearchDate} from '../utazasajanlo/prefill';

export const packages=[{id:'budget',name:'Takarékos',description:'Az alsó helyi költségbecslés'},{id:'normal',name:'Kényelmes',description:'A helyi költségsáv közepe'},{id:'premium',name:'Prémium',description:'A felső helyi költségbecslés'}] as const;
export type Level=typeof packages[number]['id'];
export type TransportSource='quote'|'reserve'|'manual'|null;
export type Plan={slug:string;origin:string;start:string;end:string;people:number;level:Level;rate:number;budget:number|null;transport:number|null;transportSource:TransportSource;notes:Record<string,string>;checked:string[]};
export const tasks=['Úti okmányok és belépési feltételek','Szállás és repülőjegy','Utasbiztosítás','Helyi közlekedés','Programjegyek','Csomagolás'];
export const initialPlan:Plan={slug:'roma',origin:'',start:'',end:'',people:2,level:'normal',rate:400,budget:null,transport:null,transportSource:null,notes:{},checked:[]};
export const storageKey='travelvia-plan-v2';
export const legacyKey='travelvia-plan-v1';
export const maxAmount=100000000;
export const originNames=airports;
const bounded=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const knownSlug=(s:unknown):s is string=>typeof s==='string'&&destinations.some(d=>d.slug===s);
const knownOrigin=(s:unknown):s is string=>typeof s==='string'&&Object.hasOwn(airports,s);
const safeDate=(s:unknown):s is string=>typeof s==='string'&&isISODate(s);
function numberParam(q:URLSearchParams,k:string,min:number,max:number){const raw=q.get(k);if(raw===null||!/^\d+$/.test(raw))return null;const n=Number(raw);return bounded(n,min,max)?n:null;}
export function destination(slug:string){return destinations.find(d=>d.slug===slug)??destinations[0];}
export function transportLabel(source:TransportSource){return source==='quote'?'Átvett korábbi retúrjegyár':source==='reserve'?'Tervezett utazási tartalék':source==='manual'?'Kézzel megadott utazási költség':'Utazási költség nincs megadva';}
export function supportedFlight(slug:string,origin:string){const d=destination(slug);return d.country!=='Magyarország'&&!!codes[slug]&&codes[slug]!==origin;}

// Full advisor handoff starts a fresh, unsaved plan; a destination-only link is
// still supported, without carrying forward a stale fare or another city's notes.
export function readPackagePrefill(q:URLSearchParams,today:string):Plan|null{
  const slug=q.get('cel');if(!knownSlug(slug))return null;
  const base=readPlannerPrefill(q,today);
  if(!base)return {...initialPlan,slug};
  const origin=q.get('from'),budget=numberParam(q,'budget',1,maxAmount);
  const reserve=numberParam(q,'reserve',0,maxAmount);
  const fare=numberParam(q,'fare',1,maxAmount);
  const useFare=fare!==null&&knownOrigin(origin)&&supportedFlight(slug,origin);
  const useReserve=reserve!==null&&(budget===null||reserve<=budget);
  return {...initialPlan,...base,slug,origin:knownOrigin(origin)?origin:'',budget,transport:useFare?fare:useReserve?reserve:null,transportSource:useFare?'quote':useReserve?'reserve':null};
}

// Validate stored data rather than spreading arbitrary JSON into inputs. Older
// plans used a per-person flight field; translate it to the whole-group amount.
export function restorePlan(value:unknown,legacy=false):Plan|null{
  if(!value||typeof value!=='object')return null;
  const v=value as Record<string,unknown>;
  if(!knownSlug(v.slug))return null;
  const people=bounded(v.people,1,12)?v.people:initialPlan.people;
  const rate=bounded(v.rate,1,10000)?v.rate:initialPlan.rate;
  const budget=bounded(v.budget,1,maxAmount)?v.budget:null;
  const oldFlight=bounded(v.flight,1,maxAmount)&&bounded(v.flight*people,1,maxAmount)?v.flight*people:null;
  const transport=legacy?oldFlight:bounded(v.transport,0,maxAmount)?v.transport:null;
  const source:TransportSource=transport===null?null:legacy?'manual':v.transportSource==='quote'||v.transportSource==='reserve'||v.transportSource==='manual'?v.transportSource:'manual';
  const notes:Record<string,string>={};
  if(v.notes&&typeof v.notes==='object'&&!Array.isArray(v.notes))for(const [k,val] of Object.entries(v.notes))if(isISODate(k)&&typeof val==='string')notes[k]=val.slice(0,2000);
  return {...initialPlan,slug:v.slug,origin:knownOrigin(v.origin)?v.origin:'',start:safeDate(v.start)?v.start:'',end:safeDate(v.end)?v.end:'',people,rate,level:packages.some(x=>x.id===v.level)?v.level as Level:'normal',budget,transport,transportSource:source,notes,checked:Array.isArray(v.checked)?tasks.filter(t=>v.checked instanceof Array&&v.checked.includes(t)):[]};
}
export function tripLength(p:Plan){
  if(!isISODate(p.start)||!isISODate(p.end))return null;
  const nights=(Date.parse(p.end)-Date.parse(p.start))/86400000;
  return Number.isInteger(nights)&&nights>=1&&nights<=30?{nights,days:nights+1}:null;
}
export function validPlan(p:Plan){return tripLength(p)!==null&&knownSlug(p.slug)&&bounded(p.people,1,12)&&bounded(p.rate,1,10000)&&(p.budget===null||bounded(p.budget,1,maxAmount))&&(p.transport===null||bounded(p.transport,0,maxAmount));}
export const parts=[{id:'hotel',name:'Szállás',weight:50},{id:'meals',name:'Étkezés',weight:25},{id:'sights',name:'Programok',weight:15},{id:'local',name:'Helyi közlekedés',weight:10}] as const;
export function calculatePackages(p:Plan){
  const length=tripLength(p);if(!length||!validPlan(p))return [];
  const d=destination(p.slug),unit=length.days*p.people*p.rate;
  const localLow=Math.round(d.low*unit),localHigh=Math.round(d.high*unit);
  // Use exactly the same per-person/day local cost range as the advisor.
  return packages.map(pack=>{
    const local=pack.id==='budget'?localLow:pack.id==='premium'?localHigh:Math.round((localLow+localHigh)/2);
    let assigned=0;
    const breakdown=parts.map((part,i)=>{const amount=i===parts.length-1?local-assigned:Math.floor(local*part.weight/100);assigned+=amount;return {...part,amount};});
    const total=p.transport===null?null:local+p.transport;
    const evaluated=total??local;
    return {...pack,local,breakdown,total,remaining:p.budget===null?null:p.budget-evaluated,within:p.budget===null?null:evaluated<=p.budget};
  });
}
export type PackageEstimate=ReturnType<typeof calculatePackages>[number];
export function changePlan<K extends keyof Plan>(p:Plan,k:K,value:Plan[K]):Plan{
  if(p[k]===value)return p;
  const next={...p,[k]:value};
  if(k==='slug'||k==='origin'||k==='start'||k==='end'||k==='people'){
    next.transport=null;next.transportSource=null;next.checked=[];
    if(k==='slug'||k==='start'||k==='end')next.notes={};
  }
  if(k==='transport')next.transportSource=value===null?null:'manual';
  return next;
}
export function dailyPlan(p:Plan){
  const length=tripLength(p);if(!length||!validPlan(p))return [];
  const d=destination(p.slug),sights=[...new Set(d.sights)];
  return Array.from({length:length.days},(_,i)=>{
    const date=addDays(p.start,i);
    let suggestion=i===0?'Érkezés, szállás elfoglalása és séta: '+d.area:i===length.days-1?'Kijelentkezés, szabad idő és hazautazás':sights[i-1]||'Szabad program, helyi felfedezés: '+d.area;
    if(i===0&&length.days===2&&sights[0])suggestion+=' · Ha az érkezési idő engedi: '+sights[0];
    return {date,day:i+1,suggestion,text:p.notes[date]??suggestion};
  });
}
export function flightHref(p:Plan,today:string){
  if(!supportedFlight(p.slug,p.origin))return null;
  const q=new URLSearchParams({to:codes[p.slug]});if(knownOrigin(p.origin))q.set('from',p.origin);
  const length=tripLength(p);if(length&&validSearchDate(p.start,today)&&validSearchDate(p.end,today)){q.set('date',p.start);q.set('back',p.end);q.set('round','1');}
  if(bounded(p.people,1,6))q.set('people',String(p.people));
  if(bounded(p.transport,1,20000000))q.set('budget',String(p.transport));
  else if(p.budget!==null){const selected=calculatePackages(p).find(x=>x.id===p.level);if(selected)q.set('budget',String(Math.max(1,Math.min(20000000,p.budget-selected.local))));}
  return '/?'+q.toString()+'#kereso';
}
