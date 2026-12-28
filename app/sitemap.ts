import {services} from './marketplace';
import {countries,countrySlug} from './countries';
import destinations from './destinations.json';
export default function sitemap(){return ['','/uticelok','/magazin','/utazastervezo','/ai-asszisztens','/orszagok','/szolgaltatasok',...services.map(s=>'/szolgaltatasok/'+s.slug),...countries.map(c=>'/orszagok/'+countrySlug(c)),...destinations.map(d=>'/uticelok/'+d.slug),...['rolunk','partner','adatkezeles'].map(s=>'/tajekoztato/'+s)].map(path=>({url:'https://www.travelvia.hu'+(path||'/')}));}
