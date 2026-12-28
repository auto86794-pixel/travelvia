export function toggleComparison(selected: string[], slug: string): string[] {
  return selected.includes(slug) ? selected.filter(x => x !== slug) : selected.length < 3 ? [...selected, slug] : selected;
}
export function comparisonCost(low: number, high: number, fare: number | null, budget: number) {
  return { low: low + (fare ?? 0), high: high + (fare ?? 0), remaining: budget - high - (fare ?? 0), complete: fare !== null };
}
export function cheapestComplete(rows: {slug:string; high:number; complete:boolean}[]) {
  if (rows.length < 2 || rows.some(x => !x.complete)) return [];
  const min = Math.min(...rows.map(x => x.high));
  return rows.filter(x => x.high === min).map(x => x.slug);
}
