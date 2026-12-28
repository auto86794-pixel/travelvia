import {validate,recommend,localPlan} from '../../ai-asszisztens/engine';
export const runtime='nodejs';
export async function POST(req:Request){
 let p;try{const raw=await req.text();if(raw.length>2000)return Response.json({error:'Túl hosszú kérés.'},{status:400});p=JSON.parse(raw);}catch{return Response.json({error:'Érvénytelen kérés.'},{status:400});}
 if(!validate(p))return Response.json({error:'Ellenőrizd a megadott adatokat.'},{status:400});
 const choices=recommend(p),d=choices[0],fallback=localPlan(d,p.days);
 const key=process.env.TRAVELVIA_AI_API_KEY;
 if(!key||process.env.TRAVELVIA_AI_ENABLED!=='true')return Response.json({choices,plan:fallback,mode:'local'});
 try{const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({model:process.env.TRAVELVIA_AI_MODEL||'gpt-4.1-mini',max_completion_tokens:1600,response_format:{type:'json_object'},messages:[{role:'system',content:'Magyar utazási programtervező vagy. Adj JSON objektumot plan tömbbel, minden elem day (egész szám) és text (rövid magyar szöveg). Pontosan a kért napok száma, csak a megadott célállomás. Ne állíts élő árakat, járatokat, nyitvatartást vagy foglalhatóságot. Első és utolsó nap utazásra is szolgál.'},{role:'user',content:JSON.stringify({days:p.days,interest:p.interest,destination:d.name,sights:d.sights,area:d.area})}]})});if(!r.ok)throw Error();const j=await r.json();const plan=JSON.parse(j.choices[0].message.content).plan;if(!Array.isArray(plan)||plan.length!==p.days||!plan.every((v:any,i:number)=>v.day===i+1&&typeof v.text==='string'&&v.text.length<=1500))throw Error();return Response.json({choices,plan,mode:'ai'});}catch{return Response.json({choices,plan:fallback,mode:'fallback'});}
}
