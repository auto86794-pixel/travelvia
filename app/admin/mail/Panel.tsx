'use client';
import {useActionState} from 'react';
import {diagnose} from './actions';
export default function Panel(){const [state,action,pending]=useActionState(diagnose,{lines:[]});return <section><h2>Tesztlevél</h2><form action={action}><label>Címzett<input type="email" name="recipient" required maxLength={254}/></label><button disabled={pending}>{pending?'Teszt folyamatban…':'Tesztlevél küldése'}</button><label><input type="checkbox" name="activation" value="1"/> Valódi aktiváló levél meglévő, aktiválatlan fiókhoz</label></form><div aria-live="polite">{state.lines.map((line,i)=><p key={i}>{line}</p>)}</div></section>}
