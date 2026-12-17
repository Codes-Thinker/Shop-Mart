import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { orders, STATUSES, getLines, getTotal } from "../../../data/orders";
import { formatPrice } from "../../../utils/helpers";
import StatusBadge from "../../common/statusbadge";

export default function Orders() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");

  const shown = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((o) => filter === "all" || o.status === filter);

  const tab = (active) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      active
        ? "bg-accent text-bg"
        : "border border-border text-muted hover:text-text"
    }`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-4xl font-extrabold tracking-tight">
          {t("nav.orders")}
        </h1>
        <p className="mt-2 text-xs text-muted">{t("dash.demoOrders")}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={tab(filter === s)}
          >
            {s === "all" ? t("dash.all") : t(`dash.status.${s}`)}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {shown.map((order) => (
            <motion.article
              key={order.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="rounded-3xl border border-border bg-surface p-6"
            >
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="font-heading text-lg font-bold">{order.id}</p>
                  <p className="text-sm text-muted">
                    {t("dash.placed")} {order.date}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </header>

              <ul className="divide-y divide-border">
                {getLines(order).map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-4 py-4">
                    <img
                      src={product.image}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-2xl bg-surface-2 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{product.name}</p>
                      <p className="text-sm text-muted">× {qty}</p>
                    </div>
                    <p className="font-semibold">
                      {formatPrice(product.price * qty)}
                    </p>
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
          <p className="py-12 text-center text-muted">{t("dash.noOrders")}</p>
        )}
      </div>
    </div>
  );
}