import {authorized} from '../auth';
import {redirect} from 'next/navigation';
import Panel from './Panel';
export const dynamic='force-dynamic';
export const metadata={title:'TravelVia Mail Diagnostics',robots:{index:false,follow:false}};
export default async function Page(){if(!await authorized())redirect('/admin');return <main className="tv-admin"><p><a href="/admin">← Admin Center</a></p><h1>Mail Diagnostics</h1><p>A teszt független a regisztrációtól, nem módosít felhasználói adatokat.</p><Panel/></main>}
