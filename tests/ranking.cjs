const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('node:fs')
const file=require.resolve('../app/fiok/ranking.ts')
const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText
const out={}
new Function('exports','require',js)(out,require('node:module').createRequire(file))
const {rank,valid,days}=out
const p={origin:'DEB',start:'2027-01-03',end:'2027-01-06',style:'Tengerpart',countries:['Görögország'],budget:900000,people:2,rate:400}
const today='2027-01-01'
assert(valid(p,today))
for(const patch of [{people:7},{rate:0},{end:p.start},{origin:'X'},{countries:['X']},{start:'2027-02-31',end:'2027-03-10'}])assert(!valid({...p,...patch},today))
assert.equal(days(p),4)
const r=rank(p,[])
assert.equal(r.length,49)
assert(!r.some(x=>x.d.name==='Debrecen'))
assert.equal(r[0].d.country,'Görögország')
assert.equal(r[0].d.category,'tengerpart')
assert.equal(r[0].low,r[0].d.low*4*2*400)
assert(r.find(x=>x.d.slug==='dubaj').reasons.includes('Ajánlott hónap'))
assert.equal(rank(p,['rodosz'])[0].d.slug,'rodosz')
console.log('OK')

const {selectOffers}=out;
const within=selectOffers(p,[],"within","cheap");
assert(within.every(x=>x.high<=p.budget));
assert(within.every((x,i)=>i===0||within[i-1].low<=x.low));
assert(selectOffers({...p,budget:1},[],"possible","recommended").length===0);
assert(selectOffers(p,[],"possible","headroom").every(x=>x.low<=p.budget));
console.log('2.6.0 filters OK');
