import destinations from './destinations.json';
export default function sitemap(){return ['','/uticelok','/magazin',...destinations.map(d=>'/uticelok/'+d.slug),...['rolunk','partner','adatkezeles'].map(s=>'/tajekoztato/'+s)].map(path=>({url:'https://www.travelvia.hu'+(path||'/')}));}
