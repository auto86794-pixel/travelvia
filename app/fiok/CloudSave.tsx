'use client';
import {useState} from 'react';
import {CloudUpload} from 'lucide-react';
import {saveJourney} from './journey-actions';
import {journeyMessage,type SavedComparison} from './journey-model';
import type {Plan} from '../utazastervezo/model';
export type CloudRef={id:string;revision:number};
export default function CloudSave({kind,payload,initial,disabled=false}:{kind:'plan'|'comparison';payload:Plan|SavedComparison;initial?:CloudRef|null;disabled?:boolean}){
 const [ref,setRef]=useState<CloudRef|null>(initial??null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[auth,setAuth]=useState(false);
 async function save(copy=false){setBusy(true);setMessage('');setAuth(false);try{const result=await saveJourney(kind,payload,copy?null:ref?.id??null,copy?null:ref?.revision??null);if(result.ok===true){setRef({id:result.record.id,revision:result.record.revision});setMessage('Mentve a My TravelVia fiókodba.');}else{setAuth(result.reason==='auth');setMessage(journeyMessage(result.reason));}}catch{setMessage('A felhőmentés nem sikerült.');}finally{setBusy(false);}}
 return <div className="tv-cloud-save"><div className="tv-cloud-actions"><button type="button" className="tv-advisor-submit" disabled={disabled||busy} onClick={()=>void save()}><CloudUpload size={18}/>{busy?'Mentés…':ref?'Felhőmentés frissítése':kind==='plan'?'Terv mentése a fiókba':'Összehasonlítás mentése a fiókba'}</button>{ref&&<button type="button" className="tv-guide-secondary-link" disabled={disabled||busy} onClick={()=>void save(true)}>Mentés új példányként</button>}<a className="tv-guide-secondary-link" href="/fiok/utazasaim">Mentett utazásaim ↗</a></div>{message&&<p role="status" className="tv-journey-help">{message} {auth&&<><a href="/fiok" target="_blank" rel="noopener noreferrer">Belépés új lapon ↗</a> · Belépés után térj vissza és próbáld újra.</>}</p>}</div>;
}
