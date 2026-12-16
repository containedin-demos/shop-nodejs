import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

let server;
let base;

before(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const get = (path) => fetch(base + path);
const post = (path, body) =>
  fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });

test("health check answers ok", async () => {
  const res = await get("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("the page is served", async () => {
  const res = await get("/");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  assert.match(await res.text(), /<title>The shop<\/title>/);
});

test("lists every product", async () => {
  const { products } = await (await get("/api/products")).json();
  assert.equal(products.length, 4);
  assert.ok(products.every((p) => p.id && p.name && Number.isInteger(p.price)));
});

test("gets one product, and 404s for an unknown one", async () => {
  assert.equal((await (await get("/api/products/mug")).json()).name, "Enamel mug");
  assert.equal((await get("/api/products/nope")).status, 404);
});

test("adds to the cart and totals it", async () => {
  await fetch(base + "/api/cart", { method: "DELETE" });
  assert.equal((await post("/api/cart", { id: "mug", quantity: 2 })).status, 201);
  const cart = await (await post("/api/cart", { id: "sticker" })).json();
  assert.deepEqual(cart.items.map((i) => [i.id, i.quantity]), [["mug", 2], ["sticker", 1]]);
  assert.equal(cart.total, 2 * 1200 + 400);
});

test("refuses what it cannot sell", async () => {
  await fetch(base + "/api/cart", { method: "DELETE" });
  assert.equal((await post("/api/cart", { id: "cap" })).status, 409, "sold out");
  assert.equal((await post("/api/cart", { id: "tote", quantity: 11 })).status, 409, "more than in stock");
  assert.equal((await post("/api/cart", { id: "nope" })).status, 404, "unknown product");
  assert.equal((await post("/api/cart", { id: "mug", quantity: 0 })).status, 400, "zero");
  assert.equal((await post("/api/cart", "{not json")).status, 400, "bad JSON");
  assert.deepEqual((await (await get("/api/cart")).json()).items, []);
});
