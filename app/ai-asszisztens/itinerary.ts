import type {Preferences,recommend} from './engine';
export type Pace='nyugodt'|'normál'|'intenzív';
export function itinerary(d:ReturnType<typeof recommend>[number],p:Preferences,pace:Pace,programBudget:number){
 const sights=[...new Set(d.sights)]; let cursor=0;
 const days=Array.from({length:p.days},(_,i)=>{
 const first=i===0,last=i===p.days-1;
 const morning=first?'Érkezés, transzfer és csomagok elhelyezése':last?'Kijelentkezés, szabad idő':sights[cursor++]||'Szabad felfedezés: '+d.area;
 const afternoon=last?'Transzfer és hazautazás':first?'Ismerkedés a környékkel: '+d.area:pace==='intenzív'&&cursor<sights.length?sights[cursor++] :pace==='nyugodt'?'Pihenő és rövid séta':'Helyi séta, kávézó vagy szabad program';
 const evening=last?'Hazautazás / érkezés':pace==='intenzív'?'Esti városi séta és vacsora':'Vacsora és pihenés';
 const estimate=first||last?0:Math.round((pace==='nyugodt'?5:pace==='normál'?12:20)*p.rate*p.people);
 return {day:i+1,morning,afternoon,evening,estimate};});
 const total=days.reduce((s,d)=>s+d.estimate,0);
 return {days,total,remaining:programBudget-total};
}
