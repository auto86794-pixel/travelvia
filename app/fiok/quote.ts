import { GET as fares } from "../api/flights/route";
import { codes } from "./codes";
import type { Point } from "./watch-actions";
export async function quote(w: Record<string, any>) {
  let status = "error",
    points: Point[] = [];
  try {
    const query = new URLSearchParams({
      from: w.origin,
      to: codes[w.slug],
      date: w.departure,
      back: w.arrival,
      people: String(w.people),
      round: "1",
    });
    const response = await fares(
      new Request("https://www.travelvia.hu/api/flights?" + query),
    );
    if (response.ok) {
      const f = (await response.json()).fares?.[0];
      if (!f) status = "empty";
      else if (
        f.city === codes[w.slug] &&
        f.start === w.departure &&
        f.end === w.arrival &&
        Number.isFinite(f.unit) &&
        f.unit > 0
      ) {
        status = "ok";
        points = [
          {
            at: new Date().toISOString(),
            price: Math.round(f.unit * w.people),
          },
        ];
      }
    }
  } catch {}
  return { status, points };
}
