'use client';
import {useEffect,useRef,useState} from 'react';
import {flightParameters,pickFare,type AdvisorProfile} from './recommend';
import {type FareStates} from './compare';

// One request/cache per destination and per submitted profile. Cards and the
// comparison share it; filtering or deselecting a card cannot lose a fare.
export function useFareQuotes(p:AdvisorProfile){
  const [fares,setFares]=useState<FareStates>({});
  const active=useRef(new Map<string,AbortController>());
  const latest=useRef<FareStates>({});
  useEffect(()=>()=>{const pending=[...active.current.values()];active.current.clear();pending.forEach(c=>c.abort());},[]);
  async function search(slug:string){
    const params=flightParameters(p,slug);
    if(!params||active.current.has(slug)||latest.current[slug]?.status==='ok')return;
    const c=new AbortController();active.current.set(slug,c);
    function store(value:NonNullable<FareStates[string]>){
      latest.current={...latest.current,[slug]:value};setFares(latest.current);
    }
    store({status:'busy',quote:null});
    const timer=setTimeout(()=>c.abort(),15000);
    try{
      const response=await fetch('/api/flights?'+params.toString(),{signal:c.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const quote=pickFare(await response.json(),p,slug);
      if(active.current.get(slug)!==c)return;
      store({status:quote?'ok':'empty',quote});
    }catch{if(active.current.get(slug)===c)store({status:'error',quote:null});}
    finally{clearTimeout(timer);if(active.current.get(slug)===c)active.current.delete(slug);}
  }
  return {fares,search};
}
