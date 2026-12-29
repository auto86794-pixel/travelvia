import {origins} from '../indulasi-helyek/data';
import {codes} from '../fiok/codes';
import {flightSearchHref, type Destination} from './discovery';
export function destinationPlanning(d:Destination){
 const airport=d.country==='Magyarország'?undefined:codes[d.slug];
 return {planner:'/utazastervezo?cel='+encodeURIComponent(d.slug), departures:airport?origins.map(o=>({...o,href:flightSearchHref(o.code,airport)})):[], budgets:[3,5,7].map(days=>({days,low:d.low*days,high:d.high*days}))};
}
