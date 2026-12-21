import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiDownload } from "react-icons/fi";
import { Card, Delta, Money, ease, fmtMoney } from "./ui";
import { downloadCsv, pct } from "../../../data/admindata";

const RANGES = [
  { key: "year", label: "Year", weeks: 52 },
  { key: "6m", label: "6 months", weeks: 26 },
  { key: "3m", label: "3 months", weeks: 13 },
];

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const nice = (v) => {
  const p = 10 ** Math.floor(Math.log10(v || 1));
  return Math.ceil(v / p) * p;
};
const dayFmt = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default function RevenueChart({ series, orders, i = 0, className = "" }) {
  const [range, setRange] = useState("year");
  const [hover, setHover] = useState(null);

  const weeks = RANGES.find((r) => r.key === range).weeks;

  const { data, total, top, labels } = useMemo(() => {
    const d = series.slice(-weeks);
    const max = nice(Math.max(...d.map((x) => x.value), 1));
    let lb = d
      .map((x, k) =>
        k === 0 || x.from.getMonth() !== d[k - 1].from.getMonth()
          ? { k, text: x.from.toLocaleString("en-US", { month: "short" }) }
          : null
      )
      .filter(Boolean);
    if (lb.length > 1 && lb[1].k < 4) lb = lb.slice(1);
    return {
      data: d,
      total: d.reduce((s, x) => s + x.value, 0),
      top: max,
      labels: lb,
    };
  }, [series, weeks]);

  const n = data.length;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => top * f);

  const active = hover === null ? null : data[hover];
  const prevValue =
    hover === null ? 0 : series[series.length - n + hover - 1]?.value ?? 0;
  const hPct = active ? (active.value / top) * 100 : 0;
  const left = hover === null ? 50 : Math.min(86, Math.max(14, ((hover + 0.5) / n) * 100));

  return (
    <Card i={i} className={className}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-muted">
            Revenue overview
          </h2>
          <Money value={total} className="mt-3 block text-4xl sm:text-5xl" />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex rounded-full bg-surface-2 p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setRange(r.key);
                  setHover(null);
                }}
                className={`relative rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  range === r.key ? "text-bg" : "text-muted hover:text-text"
                }`}
              >
                {range === r.key && (
                  <motion.span
                    layoutId="range-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                )}
                <span className="relative">{r.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => downloadCsv(orders)}
            aria-label="Download orders as CSV"
            title="Download orders as CSV"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-muted transition-colors hover:text-accent"
          >
            <FiDownload />
          </button>
        </div>
      </div>

      <div className="mt-10 flex gap-3">
        <div className="flex h-56 flex-col justify-between text-xs text-muted sm:h-64">
          {ticks.map((t) => (
            <span key={t} className="leading-none">
              {t === 0 ? "0" : `$${compact.format(t)}`}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="relative flex h-56 items-end gap-[2px] sm:h-64 sm:gap-[3px]"
            onMouseLeave={() => setHover(null)}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <span
                key={f}
                aria-hidden
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border/60"
                style={{ top: `${f * 100}%` }}
              />
            ))}

            {data.map((d, k) => {
              const dist = hover === null ? 99 : Math.abs(k - hover);
              const tone =
                dist === 0
                  ? "bg-accent"
                  : dist <= 3
                    ? "bg-accent/45"
                    : "bg-text/20";
              return (
                <button
                  key={`${range}-${k}`}
                  type="button"
                  aria-label={`${dayFmt(d.from)}: ${fmtMoney(d.value)}`}
                  onMouseEnter={() => setHover(k)}
                  onFocus={() => setHover(k)}
                  onClick={() => setHover(k)}
                  className="relative flex h-full min-w-0 flex-1 items-end"
                >
                  <motion.span
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: k * 0.012, duration: 0.6, ease }}
                    style={{
                      height: `${Math.max((d.value / top) * 100, 1.5)}%`,
                      originY: 1,
                    }}
                    className={`block w-full rounded-full transition-colors ${tone}`}
                  />
                </button>
              );
            })}

            <div
              aria-hidden
              className={`pointer-events-none absolute z-10 w-44 -translate-x-1/2 rounded-2xl bg-accent px-4 py-3 text-bg shadow-2xl transition-all duration-200 ${
                active ? "opacity-100" : "opacity-0"
              }`}
              style={{ left: `${left}%`, bottom: `calc(${Math.min(hPct, 72)}% + 16px)` }}
            >
              <p className="font-heading text-lg font-extrabold leading-none">
                {active ? fmtMoney(active.value) : ""}
              </p>
              <p className="mt-1.5 text-xs font-medium opacity-70">
                {active ? `${dayFmt(active.from)} – ${dayFmt(new Date(+active.to - 86400000))}` : ""}
              </p>
              {active && prevValue > 0 && (
                <p className="mt-1 text-xs font-bold">
                  {pct(active.value, prevValue) >= 0 ? "↗" : "↘"}{" "}
                  {Math.abs(pct(active.value, prevValue)).toFixed(1)}% vs week before
                </p>
              )}
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-accent" />
            </div>
          </div>

          <div className="relative mt-3 h-5 text-xs text-muted">
            {labels.map((l, idx) => (
              <span
                key={l.k}
                className={`absolute ${idx % 2 ? "hidden sm:block" : ""}`}
                style={{ left: `${(l.k / n) * 100}%` }}
              >
                {l.text}
              </span>
            ))}
          </div>
        </div>
      </div>

      {prevValue > 0 || hover === null ? (
        <Delta
          value={hover === null ? 0 : pct(active.value, prevValue)}
          className="hidden"
        />
      ) : null}
    </Card>
  );
}