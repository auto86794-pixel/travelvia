export type Destination = {
  slug: string; name: string; country: string; photo: string; sights: string[];
  area: string; tip: string; category: string; season: string; low: number; high: number;
};
export type Filters = { query: string; country: string; style: string; days: number; budget: number | null; sort: string };
export const defaultFilters: Filters = { query: '', country: '', style: '', days: 3, budget: null, sort: 'featured' };
export const featuredSlugs = ['roma','athen','barcelona','isztambul','parizs','london'];
export const weekendSlugs = ['roma','praga','krakko','becs','porto','budapest'];
export const departureIdeas = [
  { code: 'DEB', name: 'Debrecen', slugs: ['london','roma','isztambul','szaloniki'] },
  { code: 'BUD', name: 'Budapest', slugs: ['barcelona','parizs','lisszabon','athen'] },
] as const;
export const styles = [
  {value:'city',label:'Városnézés'},
  {value:'kultúra',label:'Kultúra és történelem'},
  {value:'tengerpart',label:'Tengerpart'},
  {value:'természet',label:'Természet'},
] as const;
export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export function cost(d: Destination, days: number) { return {low:d.low*days, high:d.high*days}; }
export function selectDestinations(all: Destination[], slugs: readonly string[]) {
  return slugs.flatMap(slug => { const d=all.find(x=>x.slug===slug); return d?[d]:[]; });
}
export function filterDestinations(all: Destination[], f: Filters) {
  const tokens=normalize(f.query).split(/\s+/).filter(Boolean);
  const items=all.filter(d => {
    const hay=normalize([d.name,d.country,d.category,...d.sights].join(' '));
    const matchesStyle=!f.style || (f.style==='city' ? ['város','kultúra'].includes(d.category) : d.category===f.style);
    return (!f.country||d.country===f.country) && matchesStyle && tokens.every(t=>hay.includes(t)) &&
      (f.budget===null||cost(d,f.days).high<=f.budget);
  });
  if(f.sort==='budget') items.sort((a,b)=>a.high-b.high||a.low-b.low||a.name.localeCompare(b.name,'hu'));
  if(f.sort==='name') items.sort((a,b)=>a.name.localeCompare(b.name,'hu'));
  return items;
}
export function relatedDestinations(all: Destination[], current: Destination, limit=3) {
  const score=(d:Destination)=>Number(d.country===current.country)*4+Number(d.category===current.category)*2;
  return all.filter(d=>d.slug!==current.slug).sort((a,b)=>score(b)-score(a)||Math.abs(a.high-current.high)-Math.abs(b.high-current.high)||a.name.localeCompare(b.name,'hu')).slice(0,limit);
}
export function flightSearchHref(from: string, to?: string) {
  const params=new URLSearchParams({from});
  if(to) params.set('to',to);
  return '/?'+params.toString()+'#kereso';
}
