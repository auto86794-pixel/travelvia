'use client';
import {useState} from 'react';
import {Heart,Check} from 'lucide-react';
import {saveFavorite} from './journey-actions';
import {journeyMessage} from './journey-model';
export default function FavoriteButton({slug}:{slug:string}){const [status,setStatus]=useState<'idle'|'busy'|'saved'|'auth'|'error'>('idle'),[text,setText]=useState('');async function save(){setStatus('busy');try{const result=await saveFavorite(slug);if(result.ok){setStatus('saved');setText('');}else{setStatus(result.reason==='auth'?'auth':'error');setText(journeyMessage(result.reason??'unavailable'));}}catch{setStatus('error');setText('A mentés nem sikerült.');}}return <div className="tv-favorite-control"><button type="button" className="tv-journey-favorite" disabled={status==='busy'||status==='saved'} onClick={save}>{status==='saved'?<Check size={16}/>:<Heart size={16}/>} {status==='saved'?'Kedvencekben':status==='busy'?'Mentés…':'Kedvencekhez'}</button>{text&&<small role="status">{text} {status==='auth'&&<a href="/fiok" target="_blank" rel="noopener noreferrer">Belépés ↗</a>}</small>}</div>}
