import {db} from '../../admin/db';
import type {Booking} from './model';
export async function listBookings(user:string):Promise<Booking[]>{const rows=await db()`SELECT b.id,b.journey_id,b.payload FROM travelvia_bookings b JOIN travelvia_journeys j ON j.id=b.journey_id AND j.user_id=b.user_id WHERE b.user_id=${user} ORDER BY b.updated_at DESC`;return rows.map(r=>({...r.payload,id:String(r.id),journeyId:String(r.journey_id)} as Booking));}
