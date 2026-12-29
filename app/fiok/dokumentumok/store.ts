import {db} from '../../admin/db';
export async function listDocuments(user:string){return await db()`SELECT d.id,d.booking_id,d.name,d.mime,octet_length(d.data) AS size,d.created_at::text AS created FROM travelvia_documents d JOIN travelvia_bookings b ON b.id=d.booking_id AND b.user_id=d.user_id JOIN travelvia_journeys j ON j.id=b.journey_id AND j.user_id=b.user_id WHERE d.user_id=${user} ORDER BY d.created_at DESC`;}
export {detectMime} from './mime';
