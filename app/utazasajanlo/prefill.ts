const DAY=86400000;
export function budapestToday(now=new Date()){
  return now.toLocaleDateString('sv-SE',{timeZone:'Europe/Budapest'});
}
export function addDays(date:string,n:number){return new Date(Date.parse(date)+n*DAY).toISOString().slice(0,10);}
export function isISODate(value:string){
  return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
}
export function validSearchDate(value:string,today:string){
  return isISODate(value)&&isISODate(today)&&value>=today&&Date.parse(value)-Date.parse(today)<366*DAY;
}
function numberParam(q:URLSearchParams,key:string,min:number,max:number){
  const raw=q.get(key);
  if(raw===null||!/^\d+$/.test(raw))return undefined;
  const n=Number(raw);
  return Number.isInteger(n)&&n>=min&&n<=max?n:undefined;
}
export function readFlightPrefill(q:URLSearchParams,today:string){
  const date=q.get('date')||'',back=q.get('back')||'';
  const start=validSearchDate(date,today)?date:undefined;
  const end=start&&validSearchDate(back,today)&&back>=start?back:undefined;
  return {date:start,back:end,people:numberParam(q,'people',1,6),budget:numberParam(q,'budget',1,20000000)};
}
export function readPlannerPrefill(q:URLSearchParams,today:string){
  const trip=readFlightPrefill(q,today);
  const nights=trip.date&&trip.back?(Date.parse(trip.back)-Date.parse(trip.date))/DAY:0;
  if(!trip.date||!trip.back||nights<1||nights>29||trip.people===undefined)return null;
  return {start:trip.date,end:trip.back,people:trip.people,rate:numberParam(q,'rate',200,800)??400};
}
