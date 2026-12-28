import {validate,recommend,localPlan} from '../../ai-asszisztens/engine';
export const runtime='nodejs';
export async function POST(req:Request){
 let p;try{const raw=await req.text();if(raw.length>2000)return Response.json({error:'Túl hosszú kérés.'},{status:400});p=JSON.parse(raw);}catch{return Response.json({error:'Érvénytelen kérés.'},{status:400});}
 if(!validate(p))return Response.json({error:'Ellenőrizd a megadott adatokat.'},{status:400});
 const choices=recommend(p);return Response.json({choices,plan:localPlan(choices[0],p.days),mode:'local'});
}
