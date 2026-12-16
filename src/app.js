import http from "node:http";
import fs from "node:fs";
import { products, findProduct } from "./products.js";

const page = fs.readFileSync(new URL("../public/index.html", import.meta.url));

function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new Error("body too large");
  }
  return raw ? JSON.parse(raw) : {};
}

/** Each server has its own cart, so tests never share state. */
export function createApp() {
  const cart = new Map(); // product id -> quantity

  const cartView = () => {
    const items = [...cart].map(([id, quantity]) => {
      const p = findProduct(id);
      return { id, name: p.name, quantity, price: p.price, subtotal: p.price * quantity };
    });
    return { items, total: items.reduce((sum, i) => sum + i.subtotal, 0) };
  };

  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    try {
      if (req.method === "GET" && pathname === "/") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return res.end(page);
      }
      if (req.method === "GET" && pathname === "/api/health") return send(res, 200, { status: "ok" });
      if (req.method === "GET" && pathname === "/api/products") return send(res, 200, { products });

      const one = pathname.match(/^\/api\/products\/([a-z0-9-]+)$/);
      if (req.method === "GET" && one) {
        const p = findProduct(one[1]);
        return p ? send(res, 200, p) : send(res, 404, { error: "no such product" });
      }

      if (pathname === "/api/cart") {
        if (req.method === "GET") return send(res, 200, cartView());
        if (req.method === "DELETE") {
          cart.clear();
          return send(res, 200, cartView());
        }
        if (req.method === "POST") {
          const { id, quantity = 1 } = await readJson(req);
          const p = findProduct(id);
          if (!p) return send(res, 404, { error: "no such product" });
          if (!Number.isInteger(quantity) || quantity < 1) return send(res, 400, { error: "quantity must be a whole number, 1 or more" });
          const wanted = (cart.get(id) ?? 0) + quantity;
          if (wanted > p.stock) return send(res, 409, { error: `only ${p.stock} in stock` });
          cart.set(id, wanted);
          return send(res, 201, cartView());
        }
      }
      send(res, 404, { error: "not found" });
    } catch (err) {
      send(res, 400, { error: err instanceof SyntaxError ? "invalid JSON" : err.message });
    }
  });
}
