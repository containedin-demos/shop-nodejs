// The catalog. Prices are in cents, so totals never suffer from floating point.
export const products = [
  { id: "mug", name: "Enamel mug", price: 1200, stock: 25 },
  { id: "tote", name: "Canvas tote bag", price: 1800, stock: 10 },
  { id: "cap", name: "Embroidered cap", price: 2200, stock: 0 },
  { id: "sticker", name: "Sticker pack", price: 400, stock: 100 },
];

export const findProduct = (id) => products.find((p) => p.id === id);
