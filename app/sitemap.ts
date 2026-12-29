import type {MetadataRoute} from 'next';
import {services} from './marketplace';
import {countries,countrySlug} from './countries';
import destinations from './destinations.json';
import {base} from './seo';
import {themes,themeBase,themeHref} from './utazasi-otletek/themes';
import {origins,originBase} from "./indulasi-helyek/data";
import {faqGroups} from "./gyik/data";
export default function sitemap():MetadataRoute.Sitemap {
 const paths=["/autoberles","/programok","/szallas","/gyik",...faqGroups.map(g=>"/gyik/"+g.slug),originBase,...origins.map(o=>originBase+'/'+o.slug),'/','/utazasajanlo','/uticelok',themeBase,...themes.map(themeHref),'/magazin','/utazastervezo','/ai-asszisztens','/orszagok','/szolgaltatasok',...services.map(s=>'/szolgaltatasok/'+s.slug),...countries.map(c=>'/orszagok/'+countrySlug(c)),...destinations.map(d=>'/uticelok/'+d.slug),...['rolunk','partner','adatkezeles'].map(s=>'/tajekoztato/'+s)];
 return [...new Set(paths)].map(path=>({url:base+path}));
}
