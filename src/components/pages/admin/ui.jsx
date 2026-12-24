import { useEffect, useState } from "react";
import { Link } from "react-router";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { FiArrowDownRight, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { CUSTOMERS } from "../../../data/admindata";

export const ease = [0.22, 1, 0.36, 1];

export const fmtMoney = (v) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

export const rise = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.06 * i, duration: 0.55, ease },
});

export function Card({
  i = 0,
  lift = false,
  pad = "p-6 sm:p-7",
  className = "",
  children,
}) {
  return (
    <motion.section
      {...rise(i)}
      whileHover={
        lift ? { y: -5, transition: { duration: 0.25, delay: 0 } } : undefined
      }
      className={`rounded-[2rem] border border-border bg-linear-to-br from-surface to-surface/60 backdrop-blur transition-[border-color,box-shadow] duration-300 hover:border-accent/40 hover:shadow-xl hover:shadow-primary/15 ${pad} ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function Heading({ title, to, label = "View all" }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      {to && (
        <Link
          to={to}
          className="group inline-flex items-center gap-1 text-sm font-semibold text-accent"
        >
          {label}
          <FiArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

/* count-up money with dimmed cents */
export function Money({ value, className = "" }) {
  const mv = useMotionValue(0);
  const dollars = useTransform(
    mv,
    (v) => "$" + Math.floor(v).toLocaleString("en-US")
  );
  const cents = useTransform(
    mv,
    (v) => "." + String(Math.floor((v % 1) * 100)).padStart(2, "0")
  );

  useEffect(() => {
    const c = animate(mv, value, { duration: 1.1, ease: "easeOut" });
    return () => c.stop();
  }, [value, mv]);

  return (
    <span className={`font-heading font-extrabold tracking-tight ${className}`}>
      <motion.span>{dollars}</motion.span>
      <motion.span className="opacity-45">{cents}</motion.span>
    </span>
  );
}

export function Count({ value, className = "" }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    const c = animate(mv, value, { duration: 1, ease: "easeOut" });
    return () => c.stop();
  }, [value, mv]);

  return <motion.span className={className}>{text}</motion.span>;
}

export function Delta({ value, suffix = "", className = "" }) {
  const up = value >= 0;
  const Icon = up ? FiArrowUpRight : FiArrowDownRight;
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-x-1.5 text-sm ${className}`}
    >
      <span
        className={`inline-flex items-center gap-1 font-semibold ${
          up ? "text-emerald-400" : "text-red-400"
        }`}
      >
        <Icon />
        {Math.abs(value).toFixed(2)}%
      </span>
      {suffix && <span className="text-muted">{suffix}</span>}
    </span>
  );
}

const pill = {
  processing: "bg-yellow-400/15 text-yellow-300",
  shipped: "bg-sky-400/15 text-sky-300",
  delivered: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-red-400/15 text-red-300",
};

export const STATUS_LABEL = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        pill[status] || pill.processing
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status] || status}
    </span>
  );
}

const grads = [
  "from-primary to-glow text-white",
  "from-glow to-primary text-white",
  "from-primary to-accent text-bg",
  "from-accent to-glow text-bg",
];

/* customer photo, with initials as the fallback */
export function Initials({ name = "?", className = "h-11 w-11 text-sm" }) {
  const [failed, setFailed] = useState("");
  const photo = CUSTOMERS.find((c) => c.name === name)?.photo;

  if (photo && failed !== photo) {
    return (
      <img
        src={photo}
        alt={name}
        onError={() => setFailed(photo)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }

  const hash = [...name].reduce((s, c) => s + c.charCodeAt(0), 0);
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-linear-to-br font-heading font-bold uppercase ${grads[hash % 4]} ${className}`}
    >
      {initials}
    </span>
  );
}

export function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        on ? "bg-accent" : "bg-border"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`absolute top-1 h-5 w-5 rounded-full ${
          on ? "right-1 bg-bg" : "left-1 bg-text"
        }`}
      />
    </button>
  );
}

export function PageTitle({ title, text, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 rounded-[2rem] border border-border bg-linear-to-r from-primary/30 via-surface to-surface p-6 sm:p-8">
      <div>
        <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
          {title}
        </h1>
        {text && <p className="mt-2 text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export const searchBox =
  "flex items-center gap-3 rounded-full border border-border bg-surface px-5 transition-colors focus-within:border-accent";