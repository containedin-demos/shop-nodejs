# shop-nodejs

A small Node.js shop that we use as the example app in the [ContainedIn](https://containedin.com) docs.
It has a product catalog, a cart and a page. You don't need anything beyond Node.js itself (20 or later).

```sh
npm ci       # nothing to install, but it is the command the docs use
npm test     # the API tests, with Node's built-in test runner
npm start    # the shop on http://localhost:3000 (PORT changes it)
```

## The API

| Route | What it does |
|---|---|
| `GET /` | the shop page |
| `GET /api/health` | `{"status":"ok"}` |
| `GET /api/products` | every product |
| `GET /api/products/:id` | one product, or 404 |
| `GET /api/cart` | the cart and its total |
| `POST /api/cart` | add `{"id": "mug", "quantity": 2}`; 409 if not enough stock |
| `DELETE /api/cart` | empty the cart |

Prices are in cents. The shop keeps the cart in memory, so it's empty again after a restart.

## Run it on ContainedIn

In a ContainedIn sandbox (an `ubuntu:26.04` machine has Node.js and git):

```sh
git clone --depth 1 https://github.com/containedin-demos/shop-nodejs /app
cd /app && npm ci && npm test
(setsid npm start >/tmp/shop.log 2>&1 &)
```

Then ask ContainedIn for the preview URL of port 3000 and open it in your browser. That's
`env.public_url(3000)` in the Python SDK, `await env.publicUrl(3000)` in the Node SDK, or the
`public_url` tool over MCP ([SDK reference](https://containedin.com/docs/reference/sdk)).

## Licence

MIT. See [LICENSE](LICENSE).
