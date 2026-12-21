import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiAward,
  FiBox,
  FiDollarSign,
  FiSearch,
  FiShoppingBag,
} from "react-icons/fi";
import { getOrders, productStats } from "../../../data/admindata";
import { PageTitle, Switch, fmtMoney, searchBox } from "../../pages/admin/ui";

const KEY = "sm_admin_stock";
const readStock = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

const SORTS = [
  { key: "revenue", label: "Top revenue" },
  { key: "units", label: "Most sold" },
  { key: "price", label: "Price" },
];

const whole = (v) => fmtMoney(v).replace(/\.\d\d$/, "");
const catOf = (p) => String(p.category || "other");

export default function AdminProducts() {
  const stats = useMemo(() => productStats(getOrders()), []);
  const [stock, setStock] = useState(readStock);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("revenue");
  const [soldOutOnly, setSoldOutOnly] = useState(false);

  const categories = useMemo(
    () => ["all", ...new Set(stats.map((s) => catOf(s.product)))],
    [stats]
  );

  const inStock = (p) => stock[p.id] ?? p.inStock !== false;

  const toggle = (p) => {
    const next = { ...stock, [p.id]: !inStock(p) };
    setStock(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    toast.success(`${p.name} is now ${next[p.id] ? "in stock" : "sold out"}`);
  };

  const term = q.trim().toLowerCase();
  const value = (s) => (sort === "price" ? s.product.price : s[sort]);
  const shown = stats
    .filter(
      ({ product: p }) =>
        (cat === "all" || catOf(p) === cat) &&
        (!soldOutOnly || !inStock(p)) &&
        (!term || `${p.name} ${p.brand || ""}`.toLowerCase().includes(term))
    )
    .sort((a, b) => value(b) - value(a));

  const soldOut = stats.filter((s) => !inStock(s.product)).length;
  const units = stats.reduce((n, s) => n + s.units, 0);
  const revenue = stats.reduce((n, s) => n + s.revenue, 0);
  const maxRevenue = Math.max(...stats.map((s) => s.revenue), 1);

  const summary = [
    { label: "Products", value: stats.length, icon: FiBox, tone: "bg-primary/20 text-primary" },
    { label: "Units sold", value: units.toLocaleString("en-US"), icon: FiShoppingBag, tone: "bg-sky-400/15 text-sky-300" },
    { label: "Revenue", value: whole(revenue), icon: FiDollarSign, tone: "bg-accent/15 text-accent" },
    { label: "Sold out", value: soldOut, icon: FiAlertCircle, tone: "bg-red-400/15 text-red-300", filter: true },
  ];

  const chip = (active) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-semibold capitalize transition-colors ${
      active
        ? "border-accent bg-accent text-bg"
        : "border-border bg-surface text-muted hover:text-text"
    }`;

  return (
    <div>
      <PageTitle title="Products" text="Track sales and control what's in stock." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(({ label, value: v, icon: Icon, tone, filter }) => {
          const Tag = filter ? "button" : "div";
          return (
            <Tag
              key={label}
              {...(filter && {
                type: "button",
                "aria-pressed": soldOutOnly,
                onClick: () => setSoldOutOnly((s) => !s),
              })}
              className={`rounded-3xl border bg-surface/90 p-4 text-start ${
                filter && soldOutOnly ? "border-red-400" : "border-border"
              } ${filter ? "transition hover:-translate-y-1" : ""}`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}>
                <Icon size={18} />
              </span>
              <p className="mt-3 truncate font-heading text-2xl font-extrabold">{v}</p>
              <p className="text-sm text-muted">{label}</p>
            </Tag>
          );
        })}
      </div>

      <label className={`${searchBox} mb-4`}>
        <FiSearch className="text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products"
          className="w-full min-w-0 bg-transparent py-3.5 outline-none placeholder:text-muted/60"
        />
        <span className="shrink-0 text-xs text-muted">{shown.length} results</span>
      </label>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} className={chip(cat === c)}>
            {c.replace(/-/g, " ")}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Sort by</span>
        {SORTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSort(s.key)}
            className={`rounded-full px-3 py-1.5 font-semibold ${
              sort === s.key ? "bg-surface-2 text-accent" : "text-muted hover:text-text"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {shown.map(({ product: p, units: sold, revenue: earned }, i) => {
          const available = inStock(p);
          const rank = stats.findIndex((s) => s.product.id === p.id) + 1;
          return (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 8) * 0.04 }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-surface/90 transition-colors hover:border-accent/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                <img
                  src={p.image}
                  alt={p.name}
                  onError={(e) => (e.target.style.display = "none")}
                  className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${
                    available ? "" : "opacity-40 grayscale"
                  }`}
                />
                {rank <= 3 && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg">
                    <FiAward size={12} /> #{rank}
                  </span>
                )}
                <span className="absolute bottom-3 right-3 rounded-full bg-bg/85 px-3 py-1 font-heading text-sm font-bold backdrop-blur">
                  {whole(p.price)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {p.brand} · {catOf(p).replace(/-/g, " ")}
                </p>
                <p className="mt-1 line-clamp-2 font-heading font-bold">{p.name}</p>

                <div className="mt-auto pt-4">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-accent">{whole(earned)}</span>
                    <span className="text-muted">{sold} sold</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div
                      style={{ width: `${(earned / maxRevenue) * 100}%` }}
                      className="h-full rounded-full bg-linear-to-r from-primary to-accent"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <span className={`text-sm font-semibold ${available ? "text-emerald-300" : "text-red-300"}`}>
                      {available ? "In stock" : "Sold out"}
                    </span>
                    <Switch on={available} onChange={() => toggle(p)} label={`Stock for ${p.name}`} />
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>

      {shown.length === 0 && (
        <p className="py-14 text-center text-muted">No products match.</p>
      )}
    </div>
  );
}