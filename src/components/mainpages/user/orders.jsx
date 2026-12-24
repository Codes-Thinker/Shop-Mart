import { Link } from "react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { orders, STATUSES, getLines, getTotal } from "../../../data/orders";
import { formatPrice } from "../../../utils/helpers";
import CountUp from "../../common/countup";
import OrderTracker from "../../common/ordertracker";
import StatusBadge from "../../common/statusbadge";

export default function Orders() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");

  const sorted = [...orders].sort((a, b) => b.date.localeCompare(a.date));
  const shown = sorted.filter((o) => filter === "all" || o.status === filter);
  const countOf = (s) =>
    s === "all" ? orders.length : orders.filter((o) => o.status === s).length;
  const spent = orders.reduce((sum, o) => sum + getTotal(o), 0);

  const tab = (active) =>
    `relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      active ? "text-bg" : "border border-border text-muted hover:text-text"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-extrabold tracking-tight">
            {t("nav.orders")}
          </h1>
          <p className="mt-2 text-xs text-muted">{t("dash.demoOrders")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface px-5 py-3">
          <p className="text-xs text-muted">{t("dash.statSpent")}</p>
          <p className="font-heading text-2xl font-extrabold text-accent">
            <CountUp value={spent} format={formatPrice} />
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={tab(filter === s)}
          >
            {filter === s && (
              <motion.span
                layoutId="order-filter"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-full bg-accent"
              />
            )}
            <span className="relative">
              {s === "all" ? t("dash.all") : t(`dash.status.${s}`)} ({countOf(s)})
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {shown.map((order, i) => (
            <motion.article
              key={order.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ delay: i * 0.05, duration: 0.45 }}
              className="rounded-3xl border border-border bg-surface p-6 transition-colors hover:border-accent/40"
            >
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-heading text-lg font-bold">{order.id}</p>
                  <p className="text-sm text-muted">
                    {t("dash.placed")} {order.date}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </header>

              <div className="my-6">
                <OrderTracker status={order.status} />
              </div>

              <ul className="divide-y divide-border border-t border-border">
                {getLines(order).map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-4 py-4">
                    <img loading="lazy" decoding="async"
                      src={product.image}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-2xl bg-surface-2 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link to={`/product/${product.id}`} state={{ from: "/dashboard/orders", label: "Back to my orders" }} className="block truncate font-semibold hover:text-accent">{product.name}</Link>
                      <p className="text-sm text-muted">× {qty}</p>
                    </div>
                    <p className="font-semibold">{formatPrice(product.price * qty)}</p>
                  </li>
                ))}
              </ul>

              <footer className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-muted">{t("dash.total")}</span>
                <span className="font-heading text-xl font-extrabold text-accent">
                  {formatPrice(getTotal(order))}
                </span>
              </footer>
            </motion.article>
          ))}
        </AnimatePresence>

        {shown.length === 0 && (
          <p className="py-8 sm:py-12 text-center text-muted">{t("dash.noOrders")}</p>
        )}
      </div>
    </div>
  );
}