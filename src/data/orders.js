import { products } from "./products";

export const STATUSES = ["processing", "shipped", "delivered"];

export let orders = [];

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

export const syncOrders = (email) => {
  const overrides = read("sm_admin_status", {});
  orders = read("sm_orders", [])
    .filter((o) => (o.userEmail || o.shipping?.email) === email)
    .map((o) => ({
      id: o.id,
      date: o.date.slice(0, 10),
      status: overrides[o.id] || o.status,
      total: o.total,
      items: o.items.map((i) => ({ productId: i.id, qty: i.qty })),
    }));
};

export const getLines = (order) =>
  order.items
    .map(({ productId, qty }) => ({
      product: products.find((p) => p.id === productId),
      qty,
    }))
    .filter((l) => l.product);

export const getTotal = (order) =>
  order.total ??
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