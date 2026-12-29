import {comparisonCost,cheapestComplete,toggleComparison} from '../fiok/comparison';
import {budgetStatus,flightParameters,type AdvisorProfile,type AdvisorRow,type FareQuote} from './recommend';

export {toggleComparison};
export type FareState={status:'idle'|'busy'|'empty'|'error'|'ok';quote:FareQuote|null};
export type FareStates=Partial<Record<string,FareState>>;
export const idleFare:FareState={status:'idle',quote:null};

// A single set of dates, group size and currency rate underlies every comparison.
export function comparedRows(p:AdvisorProfile,rows:AdvisorRow[],selected:string[],fares:FareStates){
  const bySlug=new Map(rows.map(row=>[row.d.slug,row]));
  return [...new Set(selected)].filter(slug=>bySlug.has(slug)).slice(0,3).map(slug=>{
    const row=bySlug.get(slug)!;
    const supported=!!flightParameters(p,slug);
    const state=supported?(fares[slug]??idleFare):idleFare;
    const quote=supported&&state.status==='ok'&&state.quote&&Number.isSafeInteger(state.quote.price)&&state.quote.price>0?state.quote:null;
    const total=quote?comparisonCost(row.low,row.high,quote.price,p.budget):null;
    const evaluated=total??row.planned;
    const basis=total?'ticket':p.reserve===null?'local':'reserve';
    return {slug,row,supported,state,quote,total,evaluated,basis,status:budgetStatus(evaluated.low,evaluated.high,p.budget)};
  });
}
export type ComparedRow=ReturnType<typeof comparedRows>[number];

// Compare like with like: use the upper end of each estimate, and never
// give a total-cost winner when even one selected itinerary lacks a fare.
export function comparisonHighlights(rows:ComparedRow[],styleRequested=true){
  if(rows.length<2)return {local:[],total:[],fit:[]};
  const minLocal=Math.min(...rows.map(x=>x.row.high));
  const local=rows.filter(x=>x.row.high===minLocal).map(x=>x.slug);
  const total=cheapestComplete(rows.map(x=>({slug:x.slug,high:x.total?.high??0,complete:x.total!==null})));
  const bestStyle=Math.max(...rows.map(x=>Number(x.row.styleMatch)));
  const styleMatches=rows.filter(x=>Number(x.row.styleMatch)===bestStyle);
  const bestSeason=Math.max(...styleMatches.map(x=>x.row.matchedDays));
  const fit=bestSeason===0&&(!styleRequested||bestStyle===0)?[]:styleMatches.filter(x=>x.row.matchedDays===bestSeason).map(x=>x.slug);
  return {local,total,fit};
}
