export function hotelLink(destination:string, adults=2, checkin='', checkout='') {
 return '/szallas?'+new URLSearchParams({destination,adults:String(adults),checkin,checkout});
}
