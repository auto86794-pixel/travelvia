import destinations from "../destinations.json";
export const airports = { DEB: "Debrecen", BUD: "Budapest", VIE: "Bécs" };
export const styles = [
  "Bármilyen",
  "Tengerpart",
  "Városnézés",
  "Wellness",
  "Családi",
  "Luxus",
  "Természet",
];
const tags: Record<string, string[]> = {
  Wellness: ["budapest", "isztambul", "salzburg", "becs", "antalya"],
  Családi: [
    "barcelona",
    "becs",
    "london",
    "valencia",
    "rodosz",
    "budapest",
    "dubaj",
    "koppenhaga",
    "antalya",
  ],
  Luxus: [
    "dubaj",
    "abu-dzabi",
    "nizza",
    "parizs",
    "szantorini",
    "milano",
    "zurich",
  ],
};
export const countries = [...new Set(destinations.map((d) => d.country))].sort(
  (a, b) => a.localeCompare(b, "hu"),
);
export type Profile = {
  origin: keyof typeof airports;
  start: string;
  end: string;
  people: number;
  budget: number;
  rate: number;
  style: string;
  countries: string[];
};
export const days = (p: Profile) =>
  1 + (Date.parse(p.end) - Date.parse(p.start)) / 86400000;
export function valid(p: Profile, today: string) {
  const date = (v: string) =>
    typeof v === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(v) &&
    Number.isFinite(Date.parse(v)) &&
    new Date(v).toISOString().startsWith(v);
  return (
    !!p &&
    Object.hasOwn(airports, p.origin) &&
    date(p.start) &&
    date(p.end) &&
    p.start >= today &&
    days(p) >= 2 &&
    Date.parse(p.end) - Date.parse(today) < 366 * 86400000 &&
    Number.isInteger(p.people) &&
    p.people >= 1 &&
    p.people <= 6 &&
    Number.isInteger(p.budget) &&
    p.budget > 0 &&
    p.budget <= 1e9 &&
    Number.isInteger(p.rate) &&
    p.rate >= 1 &&
    p.rate <= 10000 &&
    styles.includes(p.style) &&
    Array.isArray(p.countries) &&
    p.countries.length <= countries.length &&
    p.countries.every((x) => countries.includes(x))
  );
}
const months =
  "január február március április május június július augusztus szeptember október november december".split(
    " ",
  );
function seasonal(text: string, m: number) {
  return text.split(", ").some((range) => {
    const [a, b = a] = range.split("–").map((x) => months.indexOf(x));
    return a <= b ? m >= a && m <= b : m >= a || m <= b;
  });
}
export function rank(p: Profile, favorites: string[]) {
  const unit = days(p) * p.people * p.rate;
  return destinations
    .filter((d) => d.name !== airports[p.origin])
    .map((d) => {
      const reasons: string[] = [];
      let score = 0;
      function add(n: number, t: string) {
        score += n;
        reasons.push(t);
      }
      if (p.countries.includes(d.country)) add(12, "Kedvelt ország");
      if (
        tags[p.style]?.includes(d.slug) ||
        (p.style === "Városnézés" &&
          ["kultúra", "város"].includes(d.category)) ||
        p.style.toLowerCase() === d.category
      )
        add(9, p.style);
      if (favorites.includes(d.slug)) add(5, "Kedvenced");
      if (seasonal(d.season, Number(p.start.slice(5, 7)) - 1))
        add(3, "Ajánlott hónap");
      const low = d.low * unit,
        high = d.high * unit;
      if (high <= p.budget) add(4, "Helyi keretben");
      else if (low <= p.budget) score += 2;
      return { d, low, high, score, reasons };
    })
    .sort(
      (a, b) =>
        Number(a.low > p.budget) - Number(b.low > p.budget) ||
        b.score - a.score ||
        a.low - b.low,
    );
}

export type OfferFilter = "all" | "possible" | "within";
export type OfferSort = "recommended" | "cheap" | "headroom";
export function selectOffers(p: Profile, favorites: string[], filter: OfferFilter, sort: OfferSort) {
  const rows = rank(p, favorites).filter(x => filter === "all" || (filter === "possible" ? x.low <= p.budget : x.high <= p.budget));
  if (sort === "cheap") rows.sort((a,b) => a.low-b.low || a.high-b.high || b.score-a.score);
  if (sort === "headroom") rows.sort((a,b) => a.high-b.high || a.low-b.low || b.score-a.score);
  return rows;
}
