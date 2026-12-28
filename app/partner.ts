export function hotelLink(destination: string, adults=2, checkin='', checkout='') {
  const approved = process.env.NEXT_PUBLIC_BOOKING_PARTNER_URL;
  if (approved) {
    try { const u = new URL(approved); if (u.protocol === 'https:') return u.toString(); } catch {}
  }
  return 'https://www.booking.com/searchresults.hu.html?' + new URLSearchParams({ss:destination,group_adults:String(adults),...(checkin && checkout ? {checkin,checkout}: {})});
}
