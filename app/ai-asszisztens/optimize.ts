export type TravelMode='gazdaságos'|'kiegyensúlyozott'|'prémium';
export const modes:TravelMode[]=['gazdaságos','kiegyensúlyozott','prémium'];
export function optimize(low:number,high:number,flight:number,budget:number,mode:TravelMode){
 const localLow=Math.max(0,low-flight),localHigh=Math.max(localLow,high-flight);
 const weights=[.45,.25,.12,.13,.05];
 const split=(n:number)=>{const a=weights.slice(0,4).map(w=>Math.floor(n*w));return [...a,n-a.reduce((s,v)=>s+v,0)];};
 const base=Math.round((localLow+localHigh)/2), target=Math.round(mode==='gazdaságos'?localLow:mode==='prémium'?localHigh:base);
 const original=[Math.round(flight),...split(base)], costs=[Math.round(flight),...split(target)];
 const total=costs.reduce((s,v)=>s+v,0), baseline=original.reduce((s,v)=>s+v,0);
 return {original,costs,total,baseline,savings:baseline-total,remaining:budget-total};
}
