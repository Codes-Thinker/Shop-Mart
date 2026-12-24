import { motion } from "framer-motion";
import { Link } from "react-router";
import { FiArrowLeft } from "react-icons/fi";
import CountUp from "../../common/countup";
import { TONES } from "./datatable";

export const box = "rounded-3xl border border-border bg-surface/60 p-5 transition-colors hover:border-accent/40 sm:p-6";

export const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
});

export function Hero({ icon: Icon, title, text, back, children }) {
  return (
    <motion.header {...reveal()} className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-br from-primary/35 via-surface to-surface p-6 sm:p-8">
      <motion.div animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.6, 0.35] }} transition={{ duration: 7, repeat: Infinity }} className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-4">
        {back && (
          <Link to={back} aria-label="Back" className="rounded-full border border-border bg-bg/50 p-3 transition hover:-translate-x-1 hover:border-accent">
            <FiArrowLeft />
          </Link>
        )}
        <span className="rounded-2xl bg-accent p-4 text-2xl text-bg">
          <Icon />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="break-words font-heading text-2xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="text-muted">{text}</p>
        </div>
        {children}
      </div>
    </motion.header>
  );
}

export function Stats({ items }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ label, value, format, icon: Icon, tone }, i) => (
        <motion.div key={label} {...reveal(i)} whileHover={{ y: -6 }} className={`flex items-center gap-4 rounded-3xl border border-border bg-surface/60 p-4 transition-shadow hover:shadow-xl ${TONES[tone].hover}`}>
          <span className={`inline-flex shrink-0 rounded-2xl p-3 text-xl ${TONES[tone].tile}`}>
            <Icon />
          </span>
          <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-muted">{label}</p>
          <p className="mt-1 break-words text-2xl font-extrabold">
            {typeof value === "number" ? <CountUp value={value} format={format} /> : value}
          </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}