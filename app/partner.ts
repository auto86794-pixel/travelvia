export function hotelLink(destination:string, adults=2, checkin='', checkout='') {
 return '/api/hotel?'+new URLSearchParams({destination,adults:String(adults),checkin,checkout});
}
