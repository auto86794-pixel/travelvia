const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {destinationPlanning}=require('../app/uticelok/planning.ts');const all=require('../app/destinations.json');
assert.equal(new Set(all.map(d=>d.slug)).size,all.length);
for(const d of all){const p=destinationPlanning(d);assert.equal(p.planner,'/utazastervezo?cel='+d.slug);assert.equal(p.budgets[0].low,d.low*3);assert.equal(p.budgets[2].high,d.high*7);if(d.country==='Magyarország')assert.equal(p.departures.length,0);else if(p.departures.length){assert.deepEqual(p.departures.map(o=>o.code),['DEB','BUD','VIE']);for(const o of p.departures)assert(o.href.includes('to='));}}
console.log('Destination planning OK:',all.length);
