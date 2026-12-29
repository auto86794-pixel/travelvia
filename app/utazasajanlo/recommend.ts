import destinations from '../destinations.json';
import {rank,valid,days as profileDays,styles,airports,type Profile} from '../fiok/ranking';
import {codes} from '../fiok/codes';
import {comparisonCost} from '../fiok/comparison';
import {seasonMonths,themes,themeDestinations} from '../utazasi-otletek/themes';
import {addDays,isISODate} from './prefill';

export const advisorPath='/utazasajanlo';
export const publicStyles=[...styles,'Romantikus'];
export {airports};
export const preferredCountries=[...new Set(destinations.map(d=>d.country))].sort((a,b)=>a.localeCompare(b,"hu"));
export type AdvisorProfile=Omit<Profile,'countries'> & {reserve:number|null; preferredCountry?:string};
export const days=(p:AdvisorProfile)=>profileDays({...p,countries:[]});
export type BudgetFilter='all'|'possible'|'within';
export type AdvisorSort='recommended'|'cheap'|'headroom';
export type BudgetStatus='within'|'possible'|'over';
export type Draft={origin:string;start:string;end:string;people:string;budget:string;rate:string;style:string;reserve:string; preferredCountry?:string};
export type FareQuote={price:number;link:string};

export const initialDraft:Draft={origin:'DEB',start:'',end:'',people:'2',budget:'400000',rate:'400',style:'Bármilyen',reserve:''};
export function defaultDraft(today:string):Draft{
  return {...initialDraft,start:addDays(today,30),end:addDays(today,34)};
}
const baseStyle=(style:string)=>style==='Romantikus'?'Bármilyen':style;
export function validateAdvisor(p:AdvisorProfile,today:string){
  return !!p&&publicStyles.includes(p.style)&&valid({...p,style:baseStyle(p.style),countries:[]},today)&&
    (!p.preferredCountry||preferredCountries.includes(p.preferredCountry))&&days(p)<=30&&p.budget>=10000&&p.budget<=20000000&&p.rate>=200&&p.rate<=800&&
    (p.reserve===null||Number.isInteger(p.reserve)&&p.reserve>=0&&p.reserve<=p.budget);
}
export function parseDraft(d:Draft,today:string):AdvisorProfile|null{
  const p:AdvisorProfile={origin:d.origin as AdvisorProfile['origin'],start:d.start,end:d.end,
    people:Number(d.people),budget:Number(d.budget),rate:Number(d.rate),style:d.style,
    preferredCountry:d.preferredCountry||undefined,reserve:d.reserve.trim()===''?null:Number(d.reserve)};
  if(!d.people.trim()||!d.budget.trim()||!d.rate.trim()||!validateAdvisor(p,today))return null;
  return p;
}
export function seasonalDays(season:string,start:string,end:string){
  if(!isISODate(start)||!isISODate(end))return 0;
  const total=1+(Date.parse(end)-Date.parse(start))/86400000;
  if(total<1||total>30)return 0;
  const months=seasonMonths(season);
  let count=0;
  for(let i=0;i<total;i++)if(months.includes(Number(addDays(start,i).slice(5,7))))count++;
  return count;
}
export function budgetStatus(low:number,high:number,budget:number):BudgetStatus{
  return high<=budget?'within':low<=budget?'possible':'over';
}
const romantic=themes.find(t=>t.slug==='romantikus-hetvegek')!;
const romanticSlugs=new Set(themeDestinations(destinations,romantic).map(d=>d.slug));
const statusOrder:Record<BudgetStatus,number>={within:0,possible:1,over:2};
export function recommendPublic(p:AdvisorProfile){
  const reserve=p.reserve??0;
  const rows=rank({...p,style:baseStyle(p.style),budget:p.budget-reserve,countries:[]},[]);
  const duration=days(p);
  return rows.map(row=>{
    const styleMatch=p.style==='Bármilyen'||(p.style==='Romantikus'?romanticSlugs.has(row.d.slug):row.reasons.includes(p.style));
    const matchedDays=seasonalDays(row.d.season,p.start,p.end);
    const planned= comparisonCost(row.low,row.high,p.reserve,p.budget);
    const status=budgetStatus(planned.low,planned.high,p.budget);
    // Keep the existing cost/style score, replacing the start-month-only season score with the whole period.
    const score=row.score-(row.reasons.includes('Ajánlott hónap')?3:0)+Math.round(3*matchedDays/duration)+(p.style==='Romantikus'&&styleMatch?9:0);
    const countryMatch=!p.preferredCountry||p.preferredCountry===row.d.country;
    const fit=Math.round(( (status==='within'?50:status==='possible'?30:0)+25*Number(styleMatch)+15*matchedDays/duration+10*Number(countryMatch)));
    return {...row,score,styleMatch,matchedDays,planned,status,fit,countryMatch};
  }).sort((a,b)=>statusOrder[a.status]-statusOrder[b.status]||b.fit-a.fit||b.score-a.score||a.low-b.low||a.d.name.localeCompare(b.d.name,'hu'));
}
export type AdvisorRow=ReturnType<typeof recommendPublic>[number];
export function selectRecommendations(rows:AdvisorRow[],filter:BudgetFilter,sort:AdvisorSort,styleOnly:boolean){
  const list=rows.filter(r=>(!styleOnly||r.styleMatch)&&(filter==='all'||(filter==='within'?r.status==='within':r.status!=='over')));
  if(sort==='cheap')list.sort((a,b)=>a.planned.low-b.planned.low||a.planned.high-b.planned.high||b.score-a.score);
  if(sort==='headroom')list.sort((a,b)=>b.planned.remaining-a.planned.remaining||a.planned.low-b.planned.low||b.score-a.score);
  return list;
}
export function flightParameters(p:AdvisorProfile,slug:string){
  const code=codes[slug],d=destinations.find(d=>d.slug===slug);
  // A missing city code or domestic target has no supported direct city lookup in this module.
  if(!code||!d||d.country==='Magyarország'||code===p.origin)return null;
  return new URLSearchParams({from:p.origin,to:code,date:p.start,back:p.end,people:String(p.people),round:'1'});
}
export function flightSearchUrl(p:AdvisorProfile,row:AdvisorRow){
  const q=flightParameters(p,row.d.slug);
  if(!q)return null;
  // The main flight search's budget is only the ticket ceiling, not the whole holiday budget.
  const ceiling=Math.max(1,p.reserve??(p.budget-row.low));
  q.set('budget',String(ceiling));
  return '/?'+q.toString()+'#kereso';
}
export function plannerUrl(p:AdvisorProfile,slug:string,quote?:FareQuote|null){
  const q=new URLSearchParams({cel:slug,date:p.start,back:p.end,people:String(p.people),rate:String(p.rate),from:p.origin,budget:String(p.budget)});
  if(p.reserve!==null)q.set('reserve',String(p.reserve));
  if(quote&&flightParameters(p,slug)&&Number.isSafeInteger(quote.price)&&quote.price>0&&quote.price<=100000000)q.set('fare',String(quote.price));
  return '/utazastervezo?'+q.toString();
}
export function pickFare(payload:unknown,p:AdvisorProfile,slug:string):FareQuote|null{
  const q=flightParameters(p,slug);
  if(!q||!payload||typeof payload!=='object'||!Array.isArray((payload as {fares?:unknown}).fares))return null;
  const list=(payload as {fares:unknown[]}).fares.flatMap(item=>{
    if(!item||typeof item!=='object')return [];
    const f=item as {city?:unknown;start?:unknown;end?:unknown;unit?:unknown;link?:unknown};
    if(f.city!==q.get('to')||f.start!==p.start||f.end!==p.end||typeof f.unit!=='number'||!Number.isFinite(f.unit)||f.unit<=0||typeof f.link!=='string')return [];
    let url:URL;try{url=new URL(f.link)}catch{return []}
    if(url.protocol!=='https:'||url.hostname!=='www.aviasales.com'||url.port||url.username||url.password||!url.pathname.startsWith('/search/'))return [];
    const total=Math.round(f.unit*p.people);
    if(!Number.isSafeInteger(total)||total<=0)return [];
    return [{price:total,link:url.href}];
  });
  return list.sort((a,b)=>a.price-b.price)[0]??null;
}
export function themeAdvisorHref(slug:string){
  const mapping:Record<string,string>={'romantikus-hetvegek':'Romantikus','csaladi-nyaralasok':'Családi','tengerparti-nyaralasok':'Tengerpart','luxus-es-premium-utazasok':'Luxus'};
  return mapping[slug]?advisorPath+'?'+new URLSearchParams({style:mapping[slug]}):advisorPath;
}
