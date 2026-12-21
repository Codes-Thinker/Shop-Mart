import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { products } from "../../../data/products";
import { CUSTOMERS } from "../../../data/admindata";
import { Card, Initials, fmtMoney } from "./ui";

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

const makeEvent = (secondsAgo = 0) => {
  const product = rand(products);
  const qty = 1 + Math.floor(Math.random() * 2);
  return {
    key: Math.random().toString(36).slice(2),
    customer: rand(CUSTOMERS),
    product,
    qty,
    total: product.price * qty,
    at: Date.now() - secondsAgo * 1000,
  };
};

const ago = (ms) => {
  const s = Math.floor(ms / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
};

export default function LiveFeed({ i = 0, className = "" }) {
  const [events, setEvents] = useState(() => [
    makeEvent(190),
    makeEvent(95),
    makeEvent(41),
  ]);
  const [added, setAdded] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const add = setInterval(() => {
      if (document.hidden) return;
      setEvents((e) => [makeEvent(), ...e].slice(0, 5));
      setAdded((a) => a + 1);
    }, 6000);
    return () => {
      clearInterval(tick);
      clearInterval(add);
    };
  }, []);

  return (
    <Card i={i} className={className}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-heading text-xl font-bold">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
          </span>
          Live orders
        </h2>
        <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">
          Demo feed{added > 0 ? ` · +${added}` : ""}
        </span>
      </div>

      <ul className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {events.map((e) => {
            const fresh = now - e.at < 3500;
            return (
              <motion.li
                key={e.key}
                layout
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className={`flex items-center gap-3 rounded-2xl border p-3 transition-colors duration-700 ${
                  fresh
                    ? "border-accent/60 bg-accent/10"
                    : "border-transparent bg-surface-2/40"
                }`}
              >
                <Initials name={e.customer.name} className="h-10 w-10 text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {e.customer.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {e.qty}× {e.product.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-accent">
                    {fmtMoney(e.total)}
                  </p>
                  <p className="text-xs text-muted">{ago(now - e.at)}</p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </Card>
  );
}