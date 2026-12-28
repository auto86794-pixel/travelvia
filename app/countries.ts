import destinations from './destinations.json';
export const countrySlug=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'-');
export const countries=[...new Set(destinations.map(d=>d.country))].sort((a,b)=>a.localeCompare(b,'hu'));
