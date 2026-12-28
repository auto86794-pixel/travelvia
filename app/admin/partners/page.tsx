import {authorized} from '../auth';
import {redirect} from 'next/navigation';
import {partnerList,partnerSettings,activePartner} from '../../marketplace-server';
import {savePartner} from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Partnerközpont',robots:{index:false,follow:false}};
const labels={not_applied:'Nem jelentkezett',pending:'Elbírálás alatt',approved:'Jóváhagyott',rejected:'Elutasított'};
export default async function Page({searchParams}:{searchParams:Promise<{saved?:string,error?:string}>}){
 if(!await authorized())redirect('/admin');const q=await searchParams;
 const rows=await Promise.all(partnerList.map(async p=>({...p,...await partnerSettings(p.id),active:!!await activePartner(p.id)})));
 return <main className="tv-admin"><header><h1>Partnerközpont</h1><a href="/admin">Admin</a> · <a href="/admin/analytics">Analytics</a></header><p>{rows.length} partner · {rows.filter(p=>p.active).length} aktív · {rows.filter(p=>p.status==='pending').length} elbírálás alatt</p><p>Csak a partner által jóváhagyott, teljes HTTPS affiliate linket aktiváld. A link változtatás nélkül kerül továbbításra; az úti cél átadása partnerfüggő.</p>{q.saved&&<p>Mentés sikeres.</p>}{q.error&&<p>Érvénytelen link vagy állapot. Aktiváláshoz jóváhagyás és HTTPS link szükséges.</p>}{rows.map(p=><details key={p.id}><summary>{p.name} · {labels[p.status as keyof typeof labels]||p.status} · {p.active?'Aktív':'Inaktív'}</summary><form action={savePartner}><input type="hidden" name="key" value={p.id}/><label>Jelentkezési állapot<select name="status" defaultValue={p.status}>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Jóváhagyott partnerlink<input name="url" type="url" maxLength={4000} defaultValue={p.url}/></label><label>Megjegyzés<textarea name="note" maxLength={1000} defaultValue={p.note}/></label><label><input type="checkbox" name="enabled" defaultChecked={p.enabled}/> Aktiválás</label><button>Mentés</button></form></details>)}</main>;
}
