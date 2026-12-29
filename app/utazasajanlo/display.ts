import {type BudgetStatus} from './recommend';
export const money=(n:number)=>Math.round(n).toLocaleString('hu-HU')+' Ft';
export const range=(low:number,high:number)=>money(low)+' – '+money(high);
export const statusText=(status:BudgetStatus)=>status==='within'?'A felső becslés is beleférhet':status==='possible'?'Csak az alsó becslés férhet bele':'A becsült minimum is keret felett';
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('hu-HU',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
