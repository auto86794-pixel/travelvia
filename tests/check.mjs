delete process.env.TRAVELVIA_DATABASE_URL;
import { GET } from "../app/api/flights/route.ts";
import assert from "node:assert/strict";
const call = (q = "from=BUD&people=2&round=1") =>
  GET(new Request("https://example.org/api/flights?" + q));
delete process.env.TRAVELPAYOUTS_API_TOKEN;
assert.equal((await call()).status, 503);
assert.equal((await call("from=ABC&people=1")).status, 400);
process.env.TRAVELPAYOUTS_API_TOKEN = "test-only";
const date = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const ticket = {
  transfers: 0,
  return_transfers: 1,
  origin: "BUD",
  destination: "ROM",
  price: 34000,
  departure_at: date(30),
  return_at: date(34),
};
global.fetch = async (url, options) => {
  assert(!url.includes("test-only"));
  assert.equal(options.headers["X-Access-Token"], "test-only");
  return Response.json({
    success: true,
    currency: "huf",
    data: [
      ticket,
      { ...ticket, price: 20000 },
      { ...ticket, price: -2 },
      { ...ticket, return_at: null },
    ],
  });
};
const result = await (await call()).json();
assert.deepEqual(
  result.fares.map((x) => x.unit),
  [20000, 34000],
);
assert.equal(result.fares[0].out, 0);
assert.equal(result.fares[0].inbound, 1);
assert(!JSON.stringify(result).includes("test-only"));
assert(result.fares[0].link.endsWith("2?marker=831316"));
global.fetch = async () =>
  Response.json({ success: true, currency: "rub", data: [ticket] });
assert.equal((await call()).status, 502);
global.fetch = async () => new Response("", { status: 401 });
assert.equal((await call()).status, 502);
global.fetch = async () => new Response("", { status: 429 });
assert.equal((await call()).status, 503);
console.log("OK");
