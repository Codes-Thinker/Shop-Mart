import toast from "react-hot-toast";
import { categories } from "../../../data/categories";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { STATUSES, customerOf, customerStats, fmtDate, getOrders, getProduct, lineItems, saveStatus } from "../../../data/admindata";
import { products, syncCatalog } from "../../../data/products";
import { ADMIN_PATH } from "../../../routes/adminpath";
import { Switch, fmtMoney } from "../../pages/admin/ui";
import { useStored } from "../../pages/admin/datatable";

const box = "rounded-3xl border border-border bg-surface/60 p-5";
const row = "flex items-center justify-between gap-4 border-t border-border py-3 first:border-0 hover:text-accent";

const Stats = ({ items }) => (
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
    {items.map(([label, value]) => (
      <div key={label} className={`${box} transition hover:-translate-y-1`}>
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-1 text-xl font-extrabold">{value}</p>
      </div>
    ))}
  </div>
);

const OrderList = ({ list }) => (
  <div className={box}>
    <h2 className="mb-2 font-bold">Orders</h2>
    {list.length === 0 && <p className="text-muted">No orders yet.</p>}
    {list.slice(0, 20).map((o) => (
      <Link key={o.id} to={`${ADMIN_PATH}/orders/${o.id}`} className={row}>
        <span>{o.id} · {customerOf(o)?.name}</span>
        <span className="capitalize">{o.status} · {fmtMoney(o.total)}</span>
      </Link>
    ))}
  </div>
);

const Lines = ({ lines }) => (
  <div className={box}>
    <h2 className="mb-2 font-bold">Products</h2>
    {lines.map(({ product, qty, price = product.price }) => (
      <Link key={product.id} to={`${ADMIN_PATH}/products/${product.id}`} className={row}>
        <img src={product.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
        <span className="flex-1">{product.name}</span>
        <span>{fmtMoney(price)} × {qty}</span>
        <span className="font-semibold">{fmtMoney(price * qty)}</span>
      </Link>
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
      <h1 className="text-3xl font-extrabold">{order.id}</h1>
      <Stats items={[["Date", fmtDate(order.date)], ["Total", fmtMoney(order.total)], ["Customer", customer?.name], ["City", customer?.city]]} />
      <div className={box}>
        <h2 className="mb-4 font-bold">Tracking (click to update)</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          {STATUSES.map((s, i) => (
            <button key={s} type="button" onClick={() => change(s)} className={`rounded-2xl border-t-4 p-3 text-left capitalize transition hover:-translate-y-1 ${s === order.status || (order.status !== "cancelled" && i < step) ? "border-accent bg-accent/10" : "border-border"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <Delivery order={order} />
      <Lines lines={lineItems(order)} />
      <Payment order={order} />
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
      <h1 className="text-3xl font-extrabold">{customer.name}</h1>
      <p className="text-muted">{customer.email} · {customer.city}</p>
      <Stats items={[["Total spent", fmtMoney(customer.spent)], ["Orders", customer.orders], ["Average order", fmtMoney(customer.orders ? customer.spent / customer.orders : 0)], ["Most bought", lines[0]?.product.name || "None"]]} />
      <Lines lines={lines} />
      <OrderList list={mine} />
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
      <div className={`${box} flex flex-col gap-5 sm:flex-row`}>
        <img src={product.image} alt={product.name} className="h-48 w-48 rounded-2xl object-cover" />
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold">{product.name}</h1>
          <p className="text-muted">{product.brand}</p>
          <label className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3">
            <span className="text-muted">Category</span>
            <select value={product.category} onChange={(e) => changeCategory(e.target.value)} className="rounded-full border border-border bg-surface px-4 py-2 outline-none focus:border-accent">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <p className="text-muted">{product.description}</p>
          <div className="flex items-center gap-3">
            <Switch on={inStock} onChange={() => setStock({ ...stock, [id]: !inStock })} label="In stock" />
            <span>{inStock ? "In stock" : "Sold out"}</span>
          </div>
        </div>
      </div>
      <Stats items={[["Price", fmtMoney(product.price)], ["Units sold", units], ["Revenue", fmtMoney(units * product.price)], ["Orders", orders.length]]} />
      <OrderList list={orders} />
    </div>
  );
}