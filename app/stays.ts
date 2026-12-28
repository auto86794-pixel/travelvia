export const boards = [
  "Ellátás nélkül",
  "Reggeli",
  "Félpanzió",
  "Teljes ellátás",
  "All inclusive",
];
export type Stay = {
  id: string;
  city: string;
  name: string;
  arrival: string;
  departure: string;
  guests: number;
  stars: number;
  board: string;
  price: number;
  url: string;
  published: boolean;
};
export function hotelLink(
  name: string,
  arrival: string,
  departure: string,
  people: number,
) {
  return (
    "https://www.booking.com/searchresults.hu.html?" +
    new URLSearchParams({
      ss: name,
      checkin: arrival,
      checkout: departure,
      group_adults: String(people),
      group_children: "0",
    })
  );
}
export function pair(
  stays: Stay[],
  city: string,
  start: string,
  end: string,
  people: number,
  stars: number,
  board: string,
) {
  return stays
    .filter(
      (s) =>
        s.city === city &&
        s.arrival === start &&
        s.departure === end &&
        s.guests === people &&
        s.stars >= stars &&
        (!board || s.board === board),
    )
    .sort((a, b) => a.price - b.price)[0];
}
