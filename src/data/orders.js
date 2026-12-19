import { products } from "./products";

export const orders = [
  {
    id: "SM-10211",
    date: "2026-08-14",
    status: "delivered",
    items: [{ productId: "nova-x1-pro", qty: 1 }],
  },
  {
    id: "SM-10268",
    date: "2026-09-22",
    status: "delivered",
    items: [{ productId: "pulse-anc-headphones", qty: 1 }],
  },
  {
    id: "SM-10330",
    date: "2026-10-18",
    status: "delivered",
    items: [
      { productId: "orbit-watch-s2", qty: 1 },
      { productId: "pulse-anc-headphones", qty: 1 },
    ],
  },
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

export const monthlySpend = (list, months = 6) => {
  const latest = list.length
    ? new Date(Math.max(...list.map((o) => +new Date(o.date))))
    : new Date();

  return Array.from({ length: months }, (_, i) => {
    const d = new Date(
      latest.getFullYear(),
      latest.getMonth() - (months - 1 - i),
      1
    );
    const value = list
      .filter((o) => {
        const od = new Date(o.date);
        return (
          od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth()
        );
      })
      .reduce((sum, o) => sum + getTotal(o), 0);
    return { date: d, value };
  });
};