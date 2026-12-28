import {authorized} from '../../../admin/auth';
import {metrics,statistics} from '../../../admin/statistics/data';
export const dynamic='force-dynamic';
export async function GET(){if(!await authorized())return new Response('Unauthorized',{status:401});const values=await statistics();return new Response('\uFEFFmutato;ertek\r\n'+metrics.map(([,label],i)=>label+';'+(values[i]??'Nem elérhető')).join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="travelvia-statistics.csv"','Cache-Control':'no-store'}});}
