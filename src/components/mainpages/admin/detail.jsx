import { motion } from "framer-motion";
import { FiCalendar, FiDollarSign, FiHeart, FiMapPin, FiPackage, FiShoppingBag, FiTrendingUp, FiUser } from "react-icons/fi";
import { Hero, Stats, box, reveal } from "../../pages/admin/kit";
import toast from "react-hot-toast";
import { categories } from "../../../data/categories";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { STATUSES, customerOf, customerStats, fmtDate, getOrders, getProduct, lineItems, saveStatus } from "../../../data/admindata";
import { products, syncCatalog } from "../../../data/products";
import { ADMIN_PATH } from "../../../routes/adminpath";
import { StatusPill, Switch, fmtMoney } from "../../pages/admin/ui";
import { Menu, useStored } from "../../pages/admin/datatable";

const row = "flex items-center justify-between gap-4 border-t border-border py-3 first:border-0 hover:text-accent";

const OrderList = ({ list }) => (
  <div className={box}>
    <h2 className="mb-2 font-bold">Orders</h2>
    {list.length === 0 && <p className="text-muted">No orders yet.</p>}
    {list.slice(0, 20).map((o) => (
      <Link key={o.id} to={`${ADMIN_PATH}/orders/${o.id}`} className={row}>
        <span>{o.id} · {customerOf(o)?.name}</span>
        <span className="flex items-center gap-3"><StatusPill status={o.status} />{fmtMoney(o.total)}</span>
      </Link>
    ))}
  </div>
);

const Lines = ({ lines, total }) => (
  <div className={box}>
    <h2 className="mb-2 font-bold">Products</h2>
    {lines.map(({ product, qty, price = product.price }, i) => (
      <motion.div key={product.id} {...reveal(i)}>
        <Link to={`${ADMIN_PATH}/products/${product.id}`} className="group block border-t border-border py-4 first:border-0">
          <div className="flex flex-wrap items-center gap-4">
            <img src={product.image} alt="" className="h-16 w-16 rounded-2xl object-cover transition group-hover:scale-110" />
            <span className="min-w-0 flex-1 font-semibold group-hover:text-accent">{product.name}</span>
            <span className="text-muted">{fmtMoney(price)} × {qty}</span>
            <span className="font-extrabold">{fmtMoney(price * qty)}</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <motion.div initial={{ width: 0 }} whileInView={{ width: `${(price * qty * 100) / (total ?? lines.reduce((n, l) => n + (l.price ?? l.product.price) * l.qty, 0))}%` }} viewport={{ once: true }} transition={{ duration: 1 }} className="h-full rounded-full bg-accent" />
          </div>
        </Link>
      </motion.div>
    ))}
  </div>
);

const addWorkDays = (date, days) => {
  const due = new Date(date);
  for (let left = days; left > 0; ) {
    due.setDate(due.getDate() + 1);
    if (due.getDay() % 6 !== 0) left -= 1;
  }
  return due;
};

function Delivery({ order }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const express = order.info?.delivery === "express";
  const due = addWorkDays(order.date, express ? 2 : 5);
  const left = due - now;
  const time = `${Math.floor(Math.abs(left) / 86400000)}d ${Math.floor(Math.abs(left) / 3600000) % 24}h ${Math.floor(Math.abs(left) / 60000) % 60}m ${Math.floor(Math.abs(left) / 1000) % 60}s`;
  const closed = order.status === "delivered" || order.status === "cancelled";
  const progress = order.status === "delivered" ? 100 : Math.min(100, Math.max(0, ((now - order.date) / (due - order.date)) * 100));

  return (
    <div className={box}>
      <h2 className="font-bold">{express ? "Express" : "Standard"} delivery</h2>
      <p className={`mt-2 text-3xl font-extrabold ${!closed && left < 0 ? "text-red-300" : "text-accent"}`}>
        {closed ? <span className="capitalize">{order.status}</span> : left < 0 ? `Late by ${time}` : `${time} remaining`}
      </p>
      <p className="text-sm text-muted">Due by {due.toDateString()}</p>
      {order.status !== "cancelled" && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div style={{ width: `${progress}%` }} className="h-full rounded-full bg-accent transition-all duration-700" />
        </div>
      )}
    </div>
  );
}

function Payment({ order }) {
  const { info } = order;
  if (!info) return <p className={`${box} text-muted`}>Sample order: no payment or address details.</p>;
  const rows = [["Subtotal", fmtMoney(info.subtotal)], ["Discount", `- ${fmtMoney(info.discount)}`], ["Delivery fee", fmtMoney(info.shippingFee)], ["Total", fmtMoney(info.total)]];
  const s = info.shipping;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className={box}>
        <h2 className="mb-2 font-bold">Price</h2>
        {rows.map(([label, value]) => (
          <p key={label} className="flex justify-between border-t border-border py-2 last:font-extrabold last:text-accent">
            <span>{label}</span>
            <span>{value}</span>
          </p>
        ))}
        <p className="mt-2 text-sm capitalize text-muted">Paid by {info.payment.method} {info.payment.last4 && `ending ${info.payment.last4}`}</p>
      </div>
      <div className={`${box} space-y-1`}>
        <h2 className="mb-2 font-bold">Ship to</h2>
        <p>{s.fullName}</p>
        <p className="text-muted">{s.address}, {s.city} {s.postal}, {s.country}</p>
        <p className="text-muted">{s.phone}</p>
        <p className="break-all text-muted">{s.email}</p>
      </div>
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [list, setList] = useState(getOrders);
  const order = list.find((o) => o.id === id);
  if (!order) return <p>Order not found.</p>;
  const customer = customerOf(order);
  const step = STATUSES.indexOf(order.status);
  const change = (status) => {
    saveStatus(order.id, status);
    setList(getOrders());
  };

  return (
    <div className="space-y-4">
      <Hero icon={FiPackage} title={order.id} text={`Placed ${fmtDate(order.date)}`} back={`${ADMIN_PATH}/orders`}>
        <StatusPill status={order.status} />
      </Hero>
      <Stats items={[
        { label: "Total", value: order.total, icon: FiDollarSign, tone: "emerald", format: fmtMoney },
        { label: "Items", value: order.lines.reduce((n, l) => n + l.qty, 0), icon: FiShoppingBag, tone: "sky" },
        { label: "Customer", value: customer?.name, icon: FiUser, tone: "amber" },
        { label: "City", value: customer?.city, icon: FiMapPin, tone: "rose" },
      ]} />
      <div className={box}>
        <h2 className="mb-4 font-bold">Tracking (click to update)</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          {STATUSES.map((s, i) => (
            <motion.button key={s} {...reveal(i)} whileHover={{ y: -4 }} type="button" onClick={() => change(s)} className={`rounded-2xl border p-4 text-left capitalize ${s === order.status ? "border-accent bg-accent/15" : "border-border hover:border-accent/60"}`}>
              <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-full font-bold ${s === order.status || (order.status !== "cancelled" && i < step) ? "bg-accent text-bg" : "bg-surface-2 text-muted"}`}>{i + 1}</span>
              {s}
            </motion.button>
          ))}
        </div>
      </div>
      <Delivery order={order} />
      <Lines lines={lineItems(order)} />
      <Payment order={order} />
    </div>
  );
}

const SIZE = 5;

function History({ orders, lines }) {
  const [tab, setTab] = useState("orders");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(0);
  const isOrders = tab === "orders";
  const term = q.trim().toLowerCase();

  const shown = isOrders
    ? orders
        .filter((o) => (!status || o.status === status) && `${o.id} ${lineItems(o).map((l) => l.product.name).join(" ")}`.toLowerCase().includes(term))
        .sort((a, b) => (sort === "high" ? b.total - a.total : sort === "old" ? a.date - b.date : b.date - a.date))
    : lines.filter((l) => l.product.name.toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(shown.length / SIZE));
  const current = Math.min(page, pages - 1);
  const slice = shown.slice(current * SIZE, (current + 1) * SIZE);
  const pick = (set) => (value) => {
    set(value);
    setPage(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {[["orders", `Orders (${orders.length})`], ["products", `Products (${lines.length})`]].map(([value, label]) => (
          <button key={value} type="button" onClick={() => pick(setTab)(value)} className={`rounded-full px-5 py-3 text-sm font-semibold transition ${tab === value ? "bg-accent text-bg" : "border border-border hover:border-accent"}`}>
            {label}
          </button>
        ))}
        <input value={q} onChange={(e) => pick(setQ)(e.target.value)} placeholder="Search..." className="h-12 min-w-0 flex-1 basis-48 rounded-full border border-border bg-surface px-5 text-sm outline-none focus:border-accent" />
        {isOrders && (
          <>
            <Menu label="Status" value={status} onChange={pick(setStatus)} options={[["", "Status: All"], ...STATUSES.map((v) => [v, v[0].toUpperCase() + v.slice(1)])]} />
            <Menu label="Sort by" value={sort} onChange={pick(setSort)} options={[["new", "Sort: Newest"], ["old", "Sort: Oldest"], ["high", "Sort: Highest total"]]} />
          </>
        )}
      </div>

      {shown.length === 0 ? (
        <p className={`${box} text-center text-muted`}>Nothing matches.</p>
      ) : isOrders ? (
        <OrderList list={slice} />
      ) : (
        <Lines lines={slice} total={lines.reduce((n, l) => n + l.product.price * l.qty, 0)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>{shown.length} results, page {current + 1} of {pages}</span>
        <div className="flex gap-2">
          {[["Previous", -1], ["Next", 1]].map(([label, step]) => (
            <button key={label} type="button" disabled={current + step < 0 || current + step >= pages} onClick={() => setPage(current + step)} className="rounded-full border border-border px-5 py-2 enabled:hover:border-accent disabled:opacity-40">
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const all = getOrders();
  const customer = customerStats(all).find((c) => c.id === id);
  if (!customer) return <p>Customer not found.</p>;
  const mine = all.filter((o) => o.customerId === id);
  const bought = {};
  mine.filter((o) => o.status !== "cancelled").flatMap(lineItems).forEach((l) => {
    bought[l.id] = { product: l.product, qty: (bought[l.id]?.qty || 0) + l.qty };
  });
  const lines = Object.values(bought).sort((a, b) => b.qty - a.qty);

  return (
    <div className="space-y-4">
      <Hero icon={FiUser} title={customer.name} text={`${customer.email} · ${customer.city}`} back={`${ADMIN_PATH}/customers`} />
      <Stats items={[
        { label: "Total spent", value: customer.spent, icon: FiDollarSign, tone: "emerald", format: fmtMoney },
        { label: "Orders", value: customer.orders, icon: FiPackage, tone: "sky" },
        { label: "Average order", value: customer.orders ? customer.spent / customer.orders : 0, icon: FiTrendingUp, tone: "amber", format: fmtMoney },
        { label: "Most bought", value: lines[0]?.product.name || "None", icon: FiHeart, tone: "rose" },
      ]} />
      <History key={id} orders={mine} lines={lines} />
    </div>
  );
}

export function ProductDetail() {
  const { id } = useParams();
  const [, setVersion] = useState(0);
  const [stock, setStock] = useStored("sm_admin_stock", {});
  useEffect(() => syncCatalog(), [stock]);
  const product = products.find((p) => p.id === id) || getProduct(id);
  if (!product) return <p>Product not found.</p>;
  const orders = getOrders().filter((o) => o.lines.some((l) => l.id === id));
  const units = orders.filter((o) => o.status !== "cancelled").flatMap((o) => o.lines).filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0);
  const inStock = stock[id] ?? product.inStock !== false;

  const changeCategory = (category) => {
    let moves = {};
    try {
      moves = JSON.parse(localStorage.getItem("sm_admin_moves")) || {};
    } catch {
      moves = {};
    }
    localStorage.setItem("sm_admin_moves", JSON.stringify({ ...moves, [id]: category }));
    syncCatalog();
    setVersion((v) => v + 1);
    toast.success("Category changed");
  };

  return (
    <div className="space-y-4">
      <Link to={`${ADMIN_PATH}/products`} className="inline-block text-sm text-muted hover:text-accent">← Back to products</Link>
      <div className={`${box} flex flex-col gap-5 sm:flex-row`}>
        <motion.img whileHover={{ scale: 1.05, rotate: 1 }} src={product.image} alt={product.name} className="h-56 w-full rounded-2xl object-cover sm:w-56" />
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <h1 className="break-words font-heading text-3xl font-extrabold">{product.name}</h1>
            <p className="text-muted">{product.brand}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">Category</span>
            <Menu label="Category" value={product.category} onChange={changeCategory} options={categories.map((c) => [c.id, c.name])} />
          </div>
          <p className="text-muted">{product.description}</p>
          <div className="flex items-center gap-3">
            <Switch on={inStock} onChange={() => setStock({ ...stock, [id]: !inStock })} label="In stock" />
            <span>{inStock ? "In stock" : "Sold out"}</span>
          </div>
        </div>
      </div>
      <Stats items={[
        { label: "Price", value: product.price, icon: FiDollarSign, tone: "amber", format: fmtMoney },
        { label: "Units sold", value: units, icon: FiShoppingBag, tone: "sky" },
        { label: "Revenue", value: units * product.price, icon: FiTrendingUp, tone: "emerald", format: fmtMoney },
        { label: "Orders", value: orders.length, icon: FiCalendar, tone: "rose" },
      ]} />
      <OrderList list={orders} />
    </div>
  );
}