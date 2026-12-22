import { baseProducts, products } from "./products";

const DAY = 86400000;
export const NOW = new Date();
const START = new Date("2026-01-01T00:00:00");

export const STATUSES = ["processing", "shipped", "delivered", "cancelled"];

const face = (path) => `/images/people/${path.replace("/", "-")}.jpg`;

export const CUSTOMERS = [
  { id: "c1", name: "Ayesha Khan", email: "ayesha@mail.com", city: "Karachi", photo: face("women/44") },
  { id: "c2", name: "Daniel Moore", email: "daniel@mail.com", city: "London", photo: face("men/32") },
  { id: "c3", name: "Sara Malik", email: "sara@mail.com", city: "Lahore", photo: face("women/68") },
  { id: "c4", name: "Omar Farouk", email: "omar@mail.com", city: "Dubai", photo: face("men/75") },
  { id: "c5", name: "Lina Haddad", email: "lina@mail.com", city: "Beirut", photo: face("women/65") },
  { id: "c6", name: "Noah Williams", email: "noah@mail.com", city: "Toronto", photo: face("men/46") },
  { id: "c7", name: "Zainab Ali", email: "zainab@mail.com", city: "Islamabad", photo: face("women/90") },
  { id: "c8", name: "Lucas Martin", email: "lucas@mail.com", city: "Paris", photo: face("men/22") },
];

/* seeded random so the demo data never changes between reloads */
const mulberry = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rnd = mulberry(2026);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

const byId = Object.fromEntries(baseProducts.map((p) => [p.id, p]));
export const getProduct = (id) => byId[id] || products.find((p) => p.id === id);
export const customerOf = (o) => o.customer || CUSTOMERS.find((c) => c.id === o.customerId);

export const lineItems = (o) =>
  o.lines.map((l) => ({ ...l, product: getProduct(l.id) })).filter((l) => l.product);

const raw = Array.from({ length: 320 }, () => {
  const date = new Date(START.getTime() + Math.sqrt(rnd()) * (NOW - START));
  const lines = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => ({
    id: pick(baseProducts).id,
    qty: 1 + Math.floor(rnd() * 2),
  }));
  const age = (NOW - date) / DAY;
  let status = "delivered";
  if (age < 2) status = "processing";
  else if (age < 6) status = rnd() > 0.4 ? "shipped" : "delivered";
  if (rnd() < 0.05 && age > 1) status = "cancelled";
  const total = lines.reduce((s, l) => s + byId[l.id].price * l.qty, 0);
  return { customerId: pick(CUSTOMERS).id, date, status, lines, total };
});

export const orders = raw
  .sort((a, b) => a.date - b.date)
  .map((o, i) => ({ ...o, id: `SM-${10200 + i}` }))
  .reverse();

/* status changes made in the admin Orders page are kept in the browser */
const KEY = "sm_admin_status";
const readOverrides = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
export const saveStatus = (id, status) => {
  const o = readOverrides();
  o[id] = status;
  localStorage.setItem(KEY, JSON.stringify(o));
};
export const getOrders = () => {
  const o = readOverrides();
  let placed = [];
  try {
    placed = JSON.parse(localStorage.getItem("sm_orders")) || [];
  } catch {
    placed = [];
  }
  const real = placed.map((x) => ({
    id: x.id,
    date: new Date(x.date),
    status: x.status,
    total: x.total,
    lines: x.items.filter((i) => getProduct(i.id)).map((i) => ({ id: i.id, qty: i.qty, price: i.price })),
    info: x,
    customerId: x.userEmail || x.shipping.email,
    customer: { name: x.shipping.fullName, email: x.shipping.email, city: x.shipping.city },
  }));
  return [...real, ...orders]
    .map((x) => (o[x.id] ? { ...x, status: o[x.id] } : x))
    .sort((a, b) => b.date - a.date);
};

/* ---------- maths ---------- */
const valid = (o) => o.status !== "cancelled";
const sum = (list) => list.reduce((s, o) => s + o.total, 0);
export const pct = (a, b) => (b ? ((a - b) / b) * 100 : 0);

export const kpis = (list) => {
  const d30 = +NOW - 30 * DAY;
  const d60 = +NOW - 60 * DAY;
  const cur = list.filter((o) => valid(o) && +o.date >= d30);
  const prev = list.filter((o) => valid(o) && +o.date >= d60 && +o.date < d30);
  const revenue = sum(cur);
  const prevRevenue = sum(prev);
  return {
    revenue,
    prevRevenue,
    revenueDelta: pct(revenue, prevRevenue),
    orders: cur.length,
    ordersDelta: pct(cur.length, prev.length),
  };
};

export const weekly = (list, weeks = 52) =>
  Array.from({ length: weeks }, (_, i) => {
    const from = new Date(+NOW - (weeks - i) * 7 * DAY);
    const to = new Date(+NOW - (weeks - i - 1) * 7 * DAY);
    const value = sum(
      list.filter((o) => valid(o) && o.date >= from && o.date < to)
    );
    return { from, to, value };
  });

export const categoryStats = (list) => {
  const d30 = +NOW - 30 * DAY;
  const d60 = +NOW - 60 * DAY;
  const map = {};
  for (const o of list) {
    if (!valid(o) || +o.date < d60) continue;
    for (const l of lineItems(o)) {
      const name = String(l.product.category || "other");
      const m = (map[name] ||= { name, cur: 0, prev: 0 });
      const amount = l.product.price * l.qty;
      if (+o.date >= d30) m.cur += amount;
      else m.prev += amount;
    }
  }
  return Object.values(map)
    .map((m) => ({ name: m.name, value: m.cur, delta: pct(m.cur, m.prev) }))
    .sort((a, b) => b.value - a.value);
};

export const productStats = (list, catalog = products) => {
  const map = Object.fromEntries(
    catalog.map((p) => [p.id, { product: p, units: 0, revenue: 0 }])
  );
  for (const o of list) {
    if (!valid(o)) continue;
    for (const l of lineItems(o)) {
      if (!map[l.id]) continue;
      map[l.id].units += l.qty;
      map[l.id].revenue += l.product.price * l.qty;
    }
  }
  return Object.values(map).sort((a, b) => b.revenue - a.revenue);
};

export const customerStats = (list) => {
  const extra = {};
  list.forEach((o) => {
    if (o.customer) extra[o.customerId] = { ...o.customer, id: o.customerId };
  });
  return [...CUSTOMERS, ...Object.values(extra)]
    .map((c) => {
      const mine = list.filter((o) => o.customerId === c.id && valid(o));
      return { ...c, orders: mine.length, spent: sum(mine), last: mine[0]?.date };
    })
    .sort((a, b) => b.spent - a.spent);
};

/* ---------- formatting + export ---------- */
export const fmtDate = (d) => {
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const diff = Math.round((day(NOW) - day(d)) / DAY);
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
};

export const downloadCsv = (list) => {
  const rows = [
    ["Order", "Customer", "Date", "Status", "Items", "Total"],
    ...list.map((o) => [
      o.id,
      customerOf(o)?.name ?? "",
      o.date.toISOString().slice(0, 10),
      o.status,
      o.lines.length,
      o.total.toFixed(2),
    ]),
  ];
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "shop-mart-orders.csv";
  a.click();
  URL.revokeObjectURL(a.href);
};