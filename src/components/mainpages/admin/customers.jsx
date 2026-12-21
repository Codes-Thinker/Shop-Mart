import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiAward, FiMail, FiMapPin, FiSearch } from "react-icons/fi";
import { customerStats, fmtDate, getOrders } from "../../../data/admindata";
import { Initials, PageTitle, fmtMoney, rise, searchBox } from "../../pages/admin/ui";

export default function AdminCustomers() {
  const all = useMemo(() => customerStats(getOrders()), []);
  const [q, setQ] = useState("");

  const term = q.trim().toLowerCase();
  const shown = all.filter(
    (c) => !term || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(term)
  );

  return (
    <div>
      <PageTitle title="Customers" text={`${all.length} customers, ranked by spend.`}>
        <label className={`${searchBox} w-full sm:w-80`}>
          <FiSearch className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customers"
            className="w-full min-w-0 bg-transparent py-3 outline-none placeholder:text-muted/60"
          />
        </label>
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((c, idx) => (
          <motion.article
            key={c.id}
            {...rise(idx)}
            whileHover={{ y: -6, transition: { duration: 0.25, delay: 0 } }}
            className="relative overflow-hidden rounded-[2rem] border border-border bg-surface/90 p-6 transition-colors hover:border-accent/50"
          >
            {all.indexOf(c) < 2 && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg">
                <FiAward size={12} /> Top spender
              </span>
            )}
            <Initials name={c.name} className="h-16 w-16 text-xl" />
            <h3 className="mt-4 font-heading text-lg font-bold">{c.name}</h3>
            <p className="mt-1 flex items-center gap-2 truncate text-sm text-muted">
              <FiMail size={13} /> {c.email}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted">
              <FiMapPin size={13} /> {c.city}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5">
              <div>
                <p className="font-heading text-2xl font-extrabold">{c.orders}</p>
                <p className="text-xs text-muted">Orders</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold text-accent">
                  {fmtMoney(c.spent).replace(/\.\d\d$/, "")}
                </p>
                <p className="text-xs text-muted">Spent</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">
              Last order: {c.last ? fmtDate(c.last) : "none yet"}
            </p>
          </motion.article>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="py-14 text-center text-muted">No customers match.</p>
      )}
    </div>
  );
}