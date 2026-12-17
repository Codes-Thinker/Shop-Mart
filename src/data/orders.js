import { products } from "./products";

export const orders = [
  {
    id: "SM-10482",
    date: "2026-11-28",
    status: "delivered",
    items: [
      { productId: "pulse-anc-headphones", qty: 1 },
      { productId: "orbit-watch-s2", qty: 1 },
    ],
  },
  {
    id: "SM-10417",
    date: "2026-12-05",
    status: "shipped",
    items: [{ productId: "nova-x1-pro", qty: 1 }],
  },
  {
    id: "SM-10391",
    date: "2026-12-12",
    status: "processing",
    items: [{ productId: "orbit-watch-s2", qty: 2 }],
  },
];

export const STATUSES = ["processing", "shipped", "delivered"];

export const getLines = (order) =>
  order.items
    .map(({ productId, qty }) => ({
      product: products.find((p) => p.id === productId),
      qty,
    }))
    .filter((l) => l.product);

export const getTotal = (order) =>
  getLines(order).reduce((sum, l) => sum + l.product.price * l.qty, 0);