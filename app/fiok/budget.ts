export const labels=['Repülőjegy','Szállás','Étkezés','Helyi közlekedés','Programok','Biztosítás és egyéb','Egyéb helyi becslés'] as const;
export type Budget={destination:string;people:number;days:number;budget:number;costs:number[]};
export const emptyBudget:Budget={destination:'',people:2,days:4,budget:350000,costs:[0,0,0,0,0,0,0]};
export function validBudget(v:unknown):v is Budget {
 if(!v||typeof v!=='object')return false;
 const b=v as Budget; const amount=(n:number)=>Number.isInteger(n)&&n>=0&&n<=1e9;
 return typeof b.destination==='string'&&b.destination.trim().length>0&&b.destination.length<=120&&Number.isInteger(b.people)&&b.people>=1&&b.people<=100&&Number.isInteger(b.days)&&b.days>=1&&b.days<=366&&amount(b.budget)&&Array.isArray(b.costs)&&b.costs.length===labels.length&&b.costs.every(amount);
}
export function totals(b:Budget){const total=b.costs.reduce((a,n)=>a+n,0);return {total,remaining:b.budget-total,perPerson:Math.round(total/Math.max(1,b.people)),perDay:Math.round(total/Math.max(1,b.days))};}
