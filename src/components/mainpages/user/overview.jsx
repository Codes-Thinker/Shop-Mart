import { useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowRight,
  FiCheck,
  FiDollarSign,
  FiHeart,
  FiMapPin,
  FiPackage,
  FiShoppingBag,
  FiShoppingCart,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";
import { useWishlist } from "../../../context/wishlistcontext";
import { products } from "../../../data/products";
import {
  orders,
  getLines,
  getTotal,
  monthlySpend,
} from "../../../data/orders";
import { formatPrice } from "../../../utils/helpers";
import CountUp from "../../common/countup";
import OrderTracker from "../../common/ordertracker";
import StatusBadge from "../../common/statusbadge";

const ease = [0.22, 1, 0.36, 1];

const rise = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.08 * i, duration: 0.55, ease },
});

const card = "rounded-3xl border border-border bg-surface p-6";

const smooth = (pts) =>
  pts.reduce((d, p, i, a) => {
    if (i === 0) return `M${p[0]},${p[1]}`;
    const [px, py] = a[i - 1];
    const cx = (px + p[0]) / 2;
    return `${d} C${cx},${py} ${cx},${p[1]} ${p[0]},${p[1]}`;
  }, "");

function SpendChart({ data }) {
  const { i18n } = useTranslation();
  const [hover, setHover] = useState(null);

  const W = 600;
  const H = 240;
  const padX = 28;
  const top = 32;
  const bottom = 40;
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = (W - padX * 2) / (data.length - 1);
  const pts = data.map((d, i) => [
    padX + i * step,
    top + (1 - d.value / max) * (H - top - bottom),
  ]);
  const line = smooth(pts);
  const last = pts[pts.length - 1];
  const area = `${line} L${last[0]},${H - bottom} L${pts[0][0]},${H - bottom} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible">
      <defs>
        <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--color-accent)", stopOpacity: 0.35 }} />
          <stop offset="100%" style={{ stopColor: "var(--color-accent)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {[0, 1, 2].map((i) => {
        const y = top + (i / 2) * (H - top - bottom);
        return (
          <line
            key={i}
            x1={padX}
            x2={W - padX}
            y1={y}
            y2={y}
            className="stroke-border"
            strokeDasharray="4 6"
          />
        );
      })}

      <motion.path
        d={area}
        fill="url(#spendFill)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      />
      <motion.path
        d={line}
        fill="none"
        className="stroke-accent"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />

      {pts.map(([x, y], i) => (
        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <rect x={x - step / 2} y={0} width={step} height={H} fill="transparent" />
          <motion.circle
            cx={x}
            cy={y}
            initial={{ r: 0 }}
            animate={{ r: hover === i ? 7 : 4 }}
            transition={{ delay: hover === null ? 0.9 + i * 0.1 : 0, duration: 0.25 }}
            className="fill-bg stroke-accent"
            strokeWidth="3"
          />
          <text
            x={x}
            y={H - 12}
            textAnchor="middle"
            className="fill-muted text-[12px]"
          >
            {data[i].date.toLocaleString(i18n.language, { month: "short" })}
          </text>
        </g>
      ))}

      {hover !== null && (
        <text
          x={pts[hover][0]}
          y={pts[hover][1] - 16}
          textAnchor="middle"
          className="fill-text text-[13px] font-bold"
        >
          {formatPrice(data[hover].value)}
        </text>
      )}
    </svg>
  );
}

function Ring({ percent }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" className="stroke-border" strokeWidth="8" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          className="stroke-accent"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - percent / 100) }}
          transition={{ duration: 1.4, ease, delay: 0.3 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-2xl font-extrabold">
        <CountUp value={percent} />%
      </span>
    </div>
  );
}

export default function Overview() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { ids } = useWishlist();

  const hour = new Date().getHours();
  const greet = hour < 12 ? "greetMorning" : hour < 18 ? "greetAfternoon" : "greetEvening";

  const sorted = [...orders].sort((a, b) => b.date.localeCompare(a.date));
  const active = sorted.find((o) => !["delivered", "cancelled"].includes(o.status));
  const spent = orders.reduce((sum, o) => sum + getTotal(o), 0);
  const inTransit = orders.filter((o) => o.status === "shipped").length;
  const chart = monthlySpend(orders);
  const saved = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  let addresses = 0;
  try {
    addresses =
      JSON.parse(localStorage.getItem(`sm_addresses_${user.email}`))?.length || 0;
  } catch {
    addresses = 0;
  }

  const checks = [
    { key: "chkName", done: true },
    { key: "chkAddress", done: addresses > 0 },
    { key: "chkWishlist", done: saved.length > 0 },
    { key: "chkOrder", done: orders.length > 0 },
  ];
  const percent = Math.round(
    (checks.filter((c) => c.done).length / checks.length) * 100
  );

  const stats = [
    { icon: FiPackage, label: t("dash.statOrders"), value: orders.length },
    { icon: FiTruck, label: t("dash.statTransit"), value: inTransit },
    {
      icon: FiDollarSign,
      label: t("dash.statSpent"),
      value: spent,
      format: formatPrice,
    },
    { icon: FiHeart, label: t("dash.statWishlist"), value: saved.length },
  ];

  const quick = [
    { to: "/shop", icon: FiShoppingBag, key: "dash.qShop" },
    { to: "/cart", icon: FiShoppingCart, key: "dash.qCart" },
    { to: "/dashboard/addresses", icon: FiMapPin, key: "dash.qAddr" },
    { to: "/dashboard/profile", icon: FiUser, key: "dash.qProfile" },
  ];

  return (
    <div className="space-y-6">
      {/* hero */}
      <motion.section
        {...rise(0)}
        className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-10"
      >
        <motion.div
          aria-hidden
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-10 -top-16 h-72 w-72 rounded-full bg-primary/40 blur-3xl"
        />
        <motion.div
          aria-hidden
          animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse at 80% 20%, black, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 80% 20%, black, transparent 70%)",
          }}
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-bg/40 px-3 py-1 text-xs font-semibold text-accent backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            {user.role === "admin" ? t("dash.admin") : t("dash.customer")}
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold capitalize tracking-tight sm:text-5xl">
            {t(`dash.${greet}`)},{" "}
            <span className="text-accent">{user.name}</span>
          </h1>
          <p className="mt-3 max-w-lg text-muted">{t("dash.heroText")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-bg transition-transform hover:scale-105"
            >
              {t("dash.shopNow")}
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/dashboard/orders"
              className="rounded-full border border-white/15 bg-bg/40 px-6 py-3 font-semibold backdrop-blur transition-colors hover:border-accent hover:text-accent"
            >
              {t("nav.orders")}
            </Link>
          </div>
        </div>
      </motion.section>

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, format }, i) => (
          <motion.div
            key={label}
            {...rise(i + 1)}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-4 transition-colors hover:border-accent/50 sm:p-6"
          >
            <span
              aria-hidden
              className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/10 blur-2xl transition-all group-hover:bg-accent/25"
            />
            <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Icon size={20} />
            </span>
            <p className="relative mt-5 font-heading text-2xl font-extrabold sm:text-3xl">
              <CountUp value={value} format={format} />
            </p>
            <p className="relative mt-1 text-sm text-muted">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* chart + completeness */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.section {...rise(5)} className={`${card} lg:col-span-2`}>
          <div className="mb-4">
            <h2 className="font-heading text-xl font-bold">{t("dash.spendTitle")}</h2>
            <p className="text-sm text-muted">{t("dash.spendSub")}</p>
          </div>
          <SpendChart data={chart} />
        </motion.section>

        <motion.section {...rise(6)} className={card}>
          <h2 className="font-heading text-xl font-bold">{t("dash.complete")}</h2>
          <div className="mt-5 flex items-center gap-5">
            <Ring percent={percent} />
            <ul className="space-y-2 text-sm">
              {checks.map(({ key, done }) => (
                <li
                  key={key}
                  className={`flex items-center gap-2 ${
                    done ? "text-text" : "text-muted"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      done ? "bg-accent text-bg" : "border border-border"
                    }`}
                  >
                    {done && <FiCheck size={12} />}
                  </span>
                  {t(`dash.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </motion.section>
      </div>

      {/* active order + quick actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.section {...rise(7)} className={`${card} lg:col-span-2`}>
          <h2 className="font-heading text-xl font-bold">{t("dash.activeOrder")}</h2>
          {active ? (
            <div className="mt-5 space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex -space-x-3">
                  {getLines(active)
                    .slice(0, 3)
                    .map(({ product }) => (
                      <img loading="lazy" decoding="async"
                        key={product.id}
                        src={product.image}
                        alt=""
                        className="h-14 w-14 rounded-2xl border-2 border-surface bg-surface-2 object-cover"
                      />
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{active.id}</p>
                  <p className="text-sm text-muted">{active.date}</p>
                </div>
                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                  <StatusBadge status={active.status} />
                <p className="font-heading text-xl font-extrabold text-accent">
                  {formatPrice(getTotal(active))}
                </p>
                </div>
              </div>
              <OrderTracker status={active.status} />
            </div>
          ) : (
            <p className="py-10 text-center text-muted">{t("dash.noActive")}</p>
          )}
        </motion.section>

        <motion.section {...rise(8)} className={card}>
          <h2 className="font-heading text-xl font-bold">{t("dash.quick")}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {quick.map(({ to, icon: Icon, key }) => (
              <Link
                key={to}
                to={to}
                className="group flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface-2/40 p-4 transition-all hover:-translate-y-1 hover:border-accent/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent transition-transform group-hover:scale-110">
                  <Icon />
                </span>
                <span className="text-sm font-semibold">{t(key)}</span>
              </Link>
            ))}
          </div>
        </motion.section>
      </div>

      {/* wishlist preview */}
      {saved.length > 0 && (
        <motion.section {...rise(9)} className={card}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold">{t("dash.fromWishlist")}</h2>
            <Link
              to="/dashboard/wishlist"
              className="group inline-flex items-center gap-1 text-sm font-semibold text-accent"
            >
              {t("dash.viewAll")}
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {saved.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                state={{ from: "/dashboard", label: "Back to dashboard" }}
                className="group overflow-hidden rounded-2xl border border-border bg-surface-2/40 transition-colors hover:border-accent/60"
              >
                <img loading="lazy" decoding="async"
                  src={p.image}
                  alt={p.name}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="p-3">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="text-sm font-bold text-accent">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      {/* recent orders */}
      <motion.section {...rise(10)} className={card}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold">{t("dash.recent")}</h2>
          <Link
            to="/dashboard/orders"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-accent"
          >
            {t("dash.viewAll")}
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {sorted.slice(0, 4).map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="flex -space-x-3">
                {getLines(order)
                  .slice(0, 3)
                  .map(({ product }) => (
                    <img loading="lazy" decoding="async"
                      key={product.id}
                      src={product.image}
                      alt=""
                      className="h-12 w-12 rounded-xl border-2 border-surface bg-surface-2 object-cover"
                    />
                  ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{order.id}</p>
                <p className="text-sm text-muted">{order.date}</p>
              </div>
              <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                <StatusBadge status={order.status} />
              <p className="w-24 text-right font-bold">{formatPrice(getTotal(order))}</p>
              </div>
            </li>
          ))}
        </ul>
      </motion.section>
    </div>
  );
}