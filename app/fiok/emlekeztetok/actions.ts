'use server';
import {current} from '../auth';
import {db} from '../../admin/db';
import {redirect} from 'next/navigation';
export async function saveReminder(f:FormData){
 const u=await current();if(!u)redirect('/fiok');
 await db()`UPDATE travelvia_users SET reminder_enabled=${f.get('enabled')==='on'} WHERE id=${u.id}`;
 redirect('/fiok/emlekeztetok');
}
