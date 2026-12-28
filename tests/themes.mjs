import assert from 'node:assert/strict';
import fs from 'node:fs';
import {themes,themeBase,themeHref,themeDestinations,seasonMonths,themesForDestination} from '../app/utazasi-otletek/themes.ts';
import {codes} from '../app/fiok/codes.ts';
const all=JSON.parse(fs.readFileSync(new URL('../app/destinations.json',import.meta.url)));
assert.equal(all.length,50);
assert.equal(themes.length,9);
assert.equal(themes.filter(t=>t.group==='style').length,5);
assert.equal(themes.filter(t=>t.group==='season').length,4);
assert.equal(new Set(themes.map(t=>t.slug)).size,9);
assert.equal(new Set(themes.map(t=>t.title)).size,9);
assert.equal(new Set(themes.map(t=>t.description)).size,9);
assert.deepEqual(seasonMonths('november–március'),[11,12,1,2,3]);
assert.deepEqual(seasonMonths('május–június, szeptember'),[5,6,9]);
assert.deepEqual(seasonMonths(''),[]);
assert.deepEqual(seasonMonths('ismeretlen'),[]);
assert.deepEqual(seasonMonths('január, január'),[1]);
const get=slug=>themes.find(t=>t.slug===slug);
for(const t of themes){
  const list=themeDestinations(all,t);
  assert(list.length>0,t.slug+' has no items');
  assert.equal(new Set(list.map(d=>d.slug)).size,list.length,t.slug);
  assert(list.every(d=>all.some(x=>x.slug===d.slug)),t.slug);
  assert(fs.existsSync(new URL('../public/photos/'+t.photo+'.webp',import.meta.url)));
  assert.equal(themeHref(t),themeBase+'/'+t.slug);
  assert(t.days===3||t.days===5||t.days===7);
  assert(t.tips.length===3&&t.tips.every(Boolean));
  if(t.rule.kind==='curated')assert.equal(list.length,t.rule.slugs.length);
  if(t.rule.kind==='season'){
    assert(list.length<=12);
    assert(list.every(d=>seasonMonths(d.season).some(m=>t.rule.months.includes(m))));
  }
}
const budget=themeDestinations(all,get('kedvezo-koltsegu-europai-utazasok'));
assert(budget.every(d=>d.high*3<=450&&!['Törökország','Egyesült Arab Emírségek'].includes(d.country)));
assert(budget.every((d,i)=>i===0||d.high>=budget[i-1].high));
assert.deepEqual(themeDestinations(all,get('tengerparti-nyaralasok')).map(d=>d.slug),all.filter(d=>d.category==='tengerpart').map(d=>d.slug));
assert.deepEqual(themeDestinations(all,get('teli-utazasok')).map(d=>d.slug),['dubaj','abu-dzabi']);
assert(themesForDestination(all,'roma').some(t=>t.slug==='romantikus-hetvegek'));
assert(themesForDestination(all,'dubaj').some(t=>t.slug==='teli-utazasok'));
assert.deepEqual(themesForDestination(all,'unknown'),[]);
console.log('TravelVia 2.8.3 theme tests OK; page counts:',themes.map(t=>t.slug+': '+themeDestinations(all,t).length).join(', '));
