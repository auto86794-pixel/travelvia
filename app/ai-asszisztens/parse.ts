import destinations from '../destinations.json';
import type {Preferences} from './engine';
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const targets=[...new Set(destinations.flatMap(d=>[d.name,d.country]))];
export function parseRequest(raw:string){
 const s=norm(raw); const patch:Partial<Preferences>={}; const warnings:string[]=[];
 const origins=['Debrecen','Budapest','Bécs']; const origin=origins.find(o=>new RegExp('\\b'+norm(o)+'(?:bol|rol|tol|bol indul)').test(s)); if(origin)patch.origin=origin;
 const days=s.match(/\b(\d+)\s*nap/); const people=s.match(/\b(\d+)\s*(?:fo|szemely|utas|ember)/);
 if(days)patch.days=Number(days[1]); if(people)patch.people=Number(people[1]);
 const amount=s.match(/\b(\d+(?:[.,]\d+)?(?: \d{3})*)\s*(millio|ezer|m\s*ft|k\s*ft|ft|forint)/);
 if(amount){const n=Number(amount[1].replace(/ /g,'').replace(',','.'));patch.budget=Math.round(n*(/millio|^m/.test(amount[2])?1000000:/ezer|^k/.test(amount[2])?1000:1));}
 const interest=([['tengerpart','tengerpart|strand'],['természet','termeszet|tura'],['kultúra','kultura|muzeum'],['város','varosnezes']] as const).find(([,re])=>new RegExp(re).test(s));if(interest)patch.interest=interest[0];
 const matches=targets.filter(t=>new RegExp('\\b'+norm(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:ba|be|ra|re|ban|ben|on|en|an)?\\b').test(s));
 if(matches.length>1)warnings.push('Több úti célt ismertünk fel; ellenőrizd a kiválasztást.');
 if(!Object.keys(patch).length&&!matches.length)warnings.push('Nem ismertünk fel biztos feltételt. Add meg kézzel az adatokat.');
 return {patch,target:matches[0]||'',warnings};
}
