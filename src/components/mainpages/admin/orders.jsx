import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiDownload,
  FiLayers,
  FiSearch,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";
import {
  STATUSES,
  customerOf,
  downloadCsv,
  fmtDate,
  getOrders,
  lineItems,
  saveStatus,
} from "../../../data/admindata";
import {
  Count,
  Initials,
  PageTitle,
  STATUS_LABEL,
  fmtMoney,
  searchBox,
} from "../../pages/admin/ui";

const PAGE = 12;

const META = {
  all: { icon: FiLayers, tone: "bg-primary/20 text-primary" },
  processing: { icon: FiClock, tone: "bg-yellow-400/15 text-yellow-300" },
  shipped: { icon: FiTruck, tone: "bg-sky-400/15 text-sky-300" },
  delivered: { icon: FiCheckCircle, tone: "bg-emerald-400/15 text-emerald-300" },
  cancelled: { icon: FiXCircle, tone: "bg-red-400/15 text-red-300" },
};

const NEXT = {
  processing: { to: "shipped", label: "Ship" },
  shipped: { to: "delivered", label: "Deliver" },
};

const grid = "xl:grid-cols-[1.4fr_1.4fr_1fr_0.9fr_9.5rem_6.5rem]";

function StatusMenu({ order, open, onToggle, onPick }) {
  const current = META[order.status] || META.processing;

  return (
    <div data-status-menu className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`Change status of ${order.id}`}
        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition hover:brightness-125 ${current.tone}`}
      >
        <current.icon />
        {STATUS_LABEL[order.status]}
        <FiChevronDown className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-30 mt-2 w-44 rounded-2xl border border-border bg-surface p-1.5 shadow-2xl shadow-black/50 xl:left-0 xl:right-auto"
          >
            {STATUSES.map((s) => {
              const Icon = META[s].icon;
              return (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => onPick(s)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-surface-2"
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${META[s].tone}`}>
                      <Icon size={14} />
                    </span>
                    {STATUS_LABEL[s]}
                    {order.status === s && <FiCheck className="ms-auto text-accent" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminOrders() {
  const [list, setList] = useState(() => getOrders());
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState(null);

  // close the status menu on outside click or Escape
  useEffect(() => {
    if (!openId) return undefined;
    const onDown = (e) => {
      if (!e.target.closest("[data-status-menu]")) setOpenId(null);
    };
    const onKey = (e) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return list.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (!term || `${o.id} ${customerOf(o)?.name}`.toLowerCase().includes(term))
    );
  }, [list, q, status]);

  const count = (s) =>
    s === "all" ? list.length : list.filter((o) => o.status === s).length;

  const change = (o, next) => {
    setOpenId(null);
    if (next === o.status) return;
    saveStatus(o.id, next);
    setList(getOrders());
    toast.success(`${o.id} marked as ${STATUS_LABEL[next].toLowerCase()}`);
  };

  return (
    <div>
      <PageTitle title="Orders" text="Search, filter and update every order.">
        <button
          type="button"
          onClick={() => downloadCsv(shown)}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition-transform hover:scale-105"
        >
          <FiDownload /> Export CSV
        </button>
      </PageTitle>

      {/* summary cards double as filters */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {["all", ...STATUSES].map((s) => {
          const Icon = META[s].icon;
          const active = status === s;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setStatus(s);
                setLimit(PAGE);
              }}
              className={`rounded-3xl border p-4 text-start transition hover:-translate-y-1 ${
                active
                  ? "border-accent bg-accent/10"
                  : "border-border bg-surface/90 hover:border-accent/50"
              } ${s === "all" ? "col-span-2 md:col-span-1" : ""}`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${META[s].tone}`}>
                <Icon size={18} />
              </span>
              <Count value={count(s)} className="mt-3 block font-heading text-3xl font-extrabold" />
              <span className="text-sm text-muted">
                {s === "all" ? "All orders" : STATUS_LABEL[s]}
              </span>
            </button>
          );
        })}
      </div>

      <label className={`${searchBox} mb-4`}>
        <FiSearch className="text-muted" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setLimit(PAGE);
          }}
          placeholder="Search order or customer"
          className="w-full min-w-0 bg-transparent py-3.5 outline-none placeholder:text-muted/60"
        />
        <span className="shrink-0 text-xs text-muted">{shown.length} results</span>
      </label>

      <div className={`hidden gap-4 px-5 pb-3 pt-2 text-xs uppercase tracking-widest text-muted xl:grid ${grid}`}>
        <span>Order</span>
        <span>Customer</span>
        <span>Date</span>
        <span>Total</span>
        <span>Status</span>
        <span className="text-right">Next step</span>
      </div>

      <ul className="space-y-2">
        {shown.slice(0, limit).map((o) => {
          const c = customerOf(o);
          const lines = lineItems(o);
          const items = lines.reduce((s, l) => s + l.qty, 0);
          const next = NEXT[o.status];
          return (
            <li
              key={o.id}
              className={`relative grid grid-cols-2 items-center gap-4 rounded-3xl border border-border bg-surface/90 p-4 transition-colors hover:border-accent/40 xl:px-5 ${grid} ${
                openId === o.id ? "z-20" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {lines.slice(0, 2).map(({ product }, k) => (
                    <img
                      key={k}
                      src={product.image}
                      alt=""
                      onError={(e) => (e.target.style.display = "none")}
                      className="h-11 w-11 rounded-xl border-2 border-surface bg-surface-2 object-cover"
                    />
                  ))}
                </div>
                <div>
                  <p className="whitespace-nowrap font-semibold">{o.id}</p>
                  <p className="text-xs text-muted">
                    {items} {items === 1 ? "item" : "items"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-center justify-end gap-3 xl:justify-start">
                <Initials name={c?.name} className="h-10 w-10 text-xs" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{c?.name}</p>
                  <p className="truncate text-xs text-muted">{c?.city}</p>
                </div>
              </div>

              <p className="text-sm text-muted">{fmtDate(o.date)}</p>
              <p className="text-right font-heading text-lg font-bold xl:text-left">
                {fmtMoney(o.total)}
              </p>

              <StatusMenu
                order={o}
                open={openId === o.id}
                onToggle={() => setOpenId(openId === o.id ? null : o.id)}
                onPick={(s) => change(o, s)}
              />

              <div className="flex justify-end">
                {next ? (
                  <button
                    type="button"
                    onClick={() => change(o, next.to)}
                    className="rounded-full border border-accent/50 px-4 py-2 text-xs font-bold text-accent transition-colors hover:bg-accent hover:text-bg"
                  >
                    {next.label}
                  </button>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {shown.length === 0 && (
        <p className="py-14 text-center text-muted">No orders match.</p>
      )}

      {shown.length > limit && (
        <div className="pt-5 text-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE)}
            className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            Show more ({shown.length - limit} left)
          </button>
        </div>
      )}
    </div>
  );
}