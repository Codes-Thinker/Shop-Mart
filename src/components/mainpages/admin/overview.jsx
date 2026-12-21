import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  FiBox,
  FiCamera,
  FiCpu,
  FiHeadphones,
  FiMonitor,
  FiPlus,
  FiSmartphone,
  FiTv,
  FiWatch,
} from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";
import {
  categoryStats,
  customerOf,
  fmtDate,
  getOrders,
  kpis,
  productStats,
  weekly,
} from "../../../data/admindata";
import { ADMIN_PATH } from "../../../routes/adminpath";
import RevenueChart from "../../pages/admin/revenuechart";
import GoalCard from "../../pages/admin/goalcard";
import LiveFeed from "../../pages/admin/livefeed";
import {
  Card,
  Delta,
  Heading,
  Initials,
  Money,
  StatusPill,
  ease,
  fmtMoney,
} from "../../pages/admin/ui";

const iconFor = (name) => {
  const n = name.toLowerCase();
  if (/head|audio|sound|speaker/.test(n)) return FiHeadphones;
  if (/phone|mobile/.test(n)) return FiSmartphone;
  if (/laptop|computer|pc/.test(n)) return FiMonitor;
  if (/watch|wear/.test(n)) return FiWatch;
  if (/camera|photo/.test(n)) return FiCamera;
  if (/game|gaming|console/.test(n)) return FiCpu;
  if (/tv|screen|display/.test(n)) return FiTv;
  return FiBox;
};

function Spark({ values }) {
  const max = Math.max(...values, 1);
  const d = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 28 - (v / max) * 26;
      return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-10 w-full">
      <motion.path
        d={d}
        fill="none"
        className="stroke-accent"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: 0.5, ease }}
      />
    </svg>
  );
}

export default function AdminOverview() {
  const { user } = useAuth();

  const list = useMemo(() => getOrders(), []);
  const stats = useMemo(() => kpis(list), [list]);
  const series = useMemo(() => weekly(list), [list]);
  const cats = useMemo(() => categoryStats(list).slice(0, 4), [list]);
  const best = useMemo(() => productStats(list).slice(0, 4), [list]);
  const recent = list.slice(0, 6);

  const goal =
    stats.prevRevenue > 0
      ? Math.ceil((stats.prevRevenue * 1.15) / 500) * 500
      : 5000;

  const hour = new Date().getHours();
  const greet =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const maxRevenue = Math.max(...best.map((b) => b.revenue), 1);

  return (
    <div>
      {/* hero */}
      <section className="grid grid-cols-1 items-end gap-10 pb-10 2xl:grid-cols-[1fr_28rem]">
        <div className="min-w-0">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-base text-text/70 sm:text-lg"
          >
            Track revenue, orders and stock at a glance.
          </motion.p>
          <h1 className="mt-3 break-words font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">
            {greet},{" "}
            <span className="capitalize text-accent">{user?.name || "Admin"}</span>!
          </h1>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to={`${ADMIN_PATH}/products`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 font-semibold text-bg transition-transform hover:scale-105"
            >
              <FiPlus /> Manage products
            </Link>
            <Link
              to={`${ADMIN_PATH}/orders`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-bg/40 px-7 py-4 font-semibold backdrop-blur transition-colors hover:border-accent hover:text-accent"
            >
              View orders
            </Link>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7, ease }}
          className="relative min-w-0 pt-6"
        >
          <span
            aria-hidden
            className="absolute inset-x-8 top-0 h-full rounded-[2rem] border border-white/10 bg-white/5"
          />
          <span
            aria-hidden
            className="absolute inset-x-4 top-3 h-full rounded-[2rem] border border-white/10 bg-white/10"
          />
          <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-5 backdrop-blur-xl sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2 text-text/80">
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                Revenue · last 30 days
              </span>
              <span className="font-heading text-lg font-extrabold italic text-text/40">
                SHOP–MART
              </span>
            </div>
            <Money value={stats.revenue} className="mt-6 block text-3xl sm:text-5xl" />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <span className="rounded-full bg-white/10 px-3 py-1.5">
                <Delta value={stats.revenueDelta} suffix="this month" />
              </span>
              <div className="w-28">
                <Spark values={series.slice(-12).map((s) => s.value)} />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* chart + categories */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <RevenueChart
          i={1}
          series={series}
          orders={list}
          className="min-w-0 xl:col-span-7"
        />

        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:col-span-5">
          {cats.map((c, idx) => {
            const Icon = iconFor(c.name);
            return (
              <Card
                key={c.name}
                i={idx + 2}
                lift
                pad="p-5 sm:p-6"
                className="flex min-h-40 min-w-0 flex-col justify-between sm:min-h-44"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold capitalize leading-tight text-muted sm:text-lg">
                    {c.name.replace(/-/g, " ")}
                  </h3>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <Icon size={16} />
                  </span>
                </div>
                <div className="mt-6">
                  <Money value={c.value} className="text-2xl sm:text-3xl" />
                  <Delta
                    value={c.delta}
                    suffix="vs prev. 30d"
                    className="mt-2 !text-xs sm:!text-sm"
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* two independent columns, so no card gets stretched */}
      <div className="mt-4 grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-7">
          <Card i={6} pad="p-4 sm:p-7">
            <Heading title="Recent orders" to={`${ADMIN_PATH}/orders`} />
            <ul className="space-y-3">
              {recent.map((o) => {
                const c = customerOf(o);
                return (
                  <li
                    key={o.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-surface-2/40 p-3 sm:p-4"
                  >
                    <Initials name={c?.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{c?.name}</p>
                      <p className="text-sm text-muted">{fmtDate(o.date)}</p>
                    </div>
                    <p className="hidden text-sm text-muted md:block">
                      •••• {o.id.slice(-4)}
                    </p>
                    <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                      <StatusPill status={o.status} />
                      <p className="min-w-24 text-right font-heading text-lg font-bold">
                        {fmtMoney(o.total)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card i={8} pad="p-4 sm:p-7">
            <Heading title="Top products" to={`${ADMIN_PATH}/products`} />
            <ul className="space-y-4">
              {best.map(({ product, units, revenue }, idx) => (
                <li key={product.id} className="flex items-center gap-3 sm:gap-4">
                  <img
                    src={product.image}
                    alt=""
                    onError={(e) => (e.target.style.display = "none")}
                    className="h-12 w-12 shrink-0 rounded-2xl bg-surface-2 object-cover sm:h-14 sm:w-14"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-semibold">{product.name}</p>
                      <p className="shrink-0 text-sm font-bold sm:text-base">
                        {fmtMoney(revenue)}
                      </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(revenue / maxRevenue) * 100}%` }}
                        transition={{ delay: 0.4 + idx * 0.1, duration: 1, ease }}
                        className="h-full rounded-full bg-linear-to-r from-primary to-accent"
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted">{units} units sold</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="min-w-0 space-y-4 xl:col-span-5">
          <GoalCard i={7} revenue={stats.revenue} goal={goal} />
          <LiveFeed i={9} />
        </div>
      </div>
    </div>
  );
}