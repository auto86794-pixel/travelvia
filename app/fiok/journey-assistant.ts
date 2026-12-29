import {addDays,isISODate} from '../utazasajanlo/prefill';
import {dailyPlan,destination,tasks,tripLength,type Plan} from '../utazastervezo/model';
import {expenseParts,expenseSummary,parseActual,type Actual,type JourneyRecord,type JourneyStatus} from './journey-model';

export type PlanRecord=Extract<JourneyRecord,{kind:'plan'}>;
export type Phase='upcoming'|'departure'|'travelling'|'returned'|'completed';
export const phaseLabels:Record<Phase,string>={upcoming:'Indulás előtt',departure:'Indulás napja',travelling:'Utazás közben',returned:'Utazás után',completed:'Befejezett utazás'};
export function travelPhase(p:Plan,status:JourneyStatus,today:string):Phase{
  if(status==='completed')return 'completed';
  if(today<p.start)return 'upcoming';
  if(today===p.start)return 'departure';
  if(today<=p.end)return 'travelling';
  return 'returned';
}

// These are suggested planning reminders, not legal or provider deadlines.
// Keys use the existing checklist so edits synchronize with the 2.8.7 planner.
const taskRules=[
  {task:tasks[0],lead:30,international:'Ellenőrizd az úti okmányok érvényességét és a célország aktuális belépési feltételeit a hivatalos forrásoknál.',domestic:'Készítsd elő a személyes okmányokat és a szállás esetleges bejelentkezési adatait.'},
  {task:tasks[1],lead:21,international:'Egyeztesd a szállás és az oda-vissza utazás időpontjait, a foglalások visszaigazolását és feltételeit.',domestic:'Egyeztesd a szállásfoglalást és az oda-vissza közlekedési tervet.'},
  {task:tasks[2],lead:14,international:'Nézd át az utasbiztosítást, a fedezetet és az utazáshoz kapcsolódó feltételeket.',domestic:'Gondold át, hogy az utazáshoz és a tervezett programokhoz szükséges-e biztosítás.'},
  {task:tasks[3],lead:7,international:'Tervezd meg a reptéri vagy állomási transzfert és a helyi közlekedést.',domestic:'Tervezd meg a helyi közlekedést, a parkolást és az érkezési útvonalat.'},
  {task:tasks[4],lead:7,international:'Ellenőrizd a kiválasztott programok nyitvatartását és az esetleges előzetes foglalási igényt.',domestic:'Ellenőrizd a kiválasztott programok időpontjait és az esetleges előzetes jegyvásárlást.'},
  {task:tasks[5],lead:1,international:'Az úti célhoz, az időjáráshoz és a választott közlekedéshez igazítsd a csomagokat.',domestic:'A várható időjáráshoz és a programokhoz igazítsd a csomagokat.'},
] as const;
export type TaskState='done'|'overdue'|'today'|'upcoming'|'unmarked';
export function travelTasks(p:Plan,status:JourneyStatus,today:string){
  const phase=travelPhase(p,status,today);
  const closed=phase==='completed'||phase==='returned';
  const domestic=destination(p.slug).country==='Magyarország';
  return taskRules.map(rule=>{
    const raw=addDays(p.start,-rule.lead),due=isISODate(raw)?raw:p.start;
    const state:TaskState=p.checked.includes(rule.task)?'done':closed?'unmarked':due<today?'overdue':due===today?'today':'upcoming';
    return {task:rule.task,description:domestic?rule.domestic:rule.international,due,state};
  });
}
export function budgetWatch(p:Plan,actual:Actual){
  const summary=expenseSummary(p,actual);if(!summary)return null;
  const budget=p.budget,plannedBasis=summary.plannedTotal??summary.local;
  const plannedRemaining=budget===null?null:budget-plannedBasis;
  const recordedRemaining=budget===null||summary.known===0?null:budget-summary.spent;
  const recordedRatio=budget===null||summary.known===0?null:summary.spent/budget;
  const plannedRatio=budget===null?null:plannedBasis/budget;
  return {...summary,budget,plannedBasis,plannedRemaining,recordedRemaining,recordedRatio,plannedRatio,
    plannedComplete:summary.plannedTotal!==null,
    lines:expenseParts.map(part=>({...part,planned:summary.planned[part.id],actual:actual[part.id],difference:summary.planned[part.id]!==null&&actual[part.id]!==null?summary.planned[part.id]!-actual[part.id]!:null}))
  };
}
export type Notice={kind:'warning'|'info'|'success';text:string};
export function budgetNotices(p:Plan,actual:Actual,status:JourneyStatus,today:string):Notice[]{
  const b=budgetWatch(p,actual);if(!b)return [];
  const result:Notice[]=[];
  if(b.budget===null)result.push({kind:'info',text:'Nincs megadott teljes keret. A terv szerkesztésénél állíthatod be.'});
  else {
    if(b.recordedRemaining!==null&&b.recordedRemaining<0)result.push({kind:'warning',text:'A már rögzített tényleges kiadások meghaladták a teljes keretet.'});
    else if(b.recordedRatio!==null&&b.recordedRatio>=.9)result.push({kind:'warning',text:'A rögzített kiadások elérték a keret legalább 90%-át.'});
    if(b.plannedRemaining!==null&&b.plannedRemaining<0)result.push({kind:'warning',text:b.plannedComplete?'A becsült teljes terv meghaladja a keretet.':'Már a helyi költségbecslés is meghaladja a keretet, az oda-vissza utazás nélkül.'});
    else if(b.plannedRatio!==null&&b.plannedRatio>=.9)result.push({kind:'warning',text:b.plannedComplete?'A becsült terv a keret legalább 90%-át felhasználja.':'A helyi becslés a keret legalább 90%-át felhasználja, az oda-vissza utazás nélkül.'});
    else if(b.plannedComplete&&b.plannedRemaining!==null)result.push({kind:'success',text:'A jelenlegi becsült terv belefér a megadott keretbe.'});
  }
  if(!b.plannedComplete)result.push({kind:'info',text:'Az oda-vissza utazás becslése hiányzik. A teljes tervezett költség még nem ismert.'});
  const phase=travelPhase(p,status,today);
  if((phase==='returned'||phase==='completed')&&!b.complete)result.push({kind:'info',text:'Az utazás utáni pénzügyi összesítéshez töltsd ki mind az öt tényleges kiadási kategóriát; csak a valóban nulla kiadáshoz írj 0 Ft-ot.'});
  return result;
}
export function buildAssistant(p:Plan,status:JourneyStatus,actual:Actual,today:string){
  const phase=travelPhase(p,status,today);
  const reminders=travelTasks(p,status,today);
  const done=reminders.filter(t=>t.state==='done').length;
  return {phase,reminders,done,total:reminders.length,urgent:reminders.filter(t=>t.state==='overdue'||t.state==='today').length,
    daysUntil:Math.round((Date.parse(p.start)-Date.parse(today))/86400000),
    length:tripLength(p),days:dailyPlan(p),budget:budgetWatch(p,actual),notices:budgetNotices(p,actual,status,today)};
}
// Invalid draft values never feed misleading report or budget calculations.
export const validActualDraft=(actual:unknown)=>parseActual(actual)!==null;
export function nextActiveJourney(records:PlanRecord[],today:string){
  return records.filter(r=>r.status!=='completed'&&r.payload.end>=today).sort((a,b)=>a.payload.start.localeCompare(b.payload.start)||a.payload.end.localeCompare(b.payload.end)||a.id.localeCompare(b.id))[0]??null;
}
