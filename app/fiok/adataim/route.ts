import { current } from "../auth";
import { db } from "../../admin/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const user = await current();
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (!user) return new Response(null, { status: 401, headers });
  const sql = db();
  const trips =
    await sql`SELECT destination,departure::text as departure,budget,notes,checklist FROM travelvia_trips WHERE user_id=${user.id} ORDER BY departure`;
  const favorites =
    await sql`SELECT slug FROM travelvia_favorites WHERE user_id=${user.id} ORDER BY slug`;
  const watches =
    await sql`SELECT kind,slug,origin,start_day::text,end_day::text,people,hotel,target,history,checked_at,status,alert_mode,alert_sent,alert_result FROM travelvia_watches WHERE user_id=${user.id}`;
  const budgets=await sql`SELECT payload,updated_at FROM travelvia_budgets WHERE user_id=${user.id}`.catch(()=>[]);
  const journeys=await sql`SELECT kind,payload,status,actual,created_at,updated_at FROM travelvia_journeys WHERE user_id=${user.id} ORDER BY updated_at DESC`.catch(()=>[]);
  const bookings=await sql`SELECT id,journey_id,payload,updated_at FROM travelvia_bookings WHERE user_id=${user.id}`.catch(()=>[]);
  return Response.json(
    {
      email: user.email,
      preferences: user.preferences,
      trips,
      favorites,
      watches,
      budgets,
      journeys,
      bookings,
    },
    {
      headers: {
        ...headers,
        "Content-Disposition": 'attachment; filename="TravelVia-adataim.json"',
      },
    },
  );
}
