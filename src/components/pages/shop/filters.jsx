import { useEffect } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiCheck, FiStar, FiX } from "react-icons/fi";
import {
  PRICE_MAX,
  PRICE_MIN,
  brandList,
  categoryCounts,
} from "../../../hooks/useshopfilters";
import { categories } from "../../../data/categories";

const STEP = 10;

const thumb =
  "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent outline-none " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-bg [&::-webkit-slider-thumb]:shadow-[0_0_14px_var(--color-primary)] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-bg";

function Money({ value }) {
  const mv = useMotionValue(value);
  const text = useTransform(
    mv,
    (v) => `$${Math.round(v).toLocaleString()}`
  );

  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.25, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}

function Group({ title, children }) {
  return (
    <div className="border-b border-border py-5 last:border-b-0">
      <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-widest">
        {title}
      </h4>
      {children}
    </div>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-2 text-sm"
    >
      <span className={checked ? "text-text" : "text-muted"}>{label}</span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-border"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={`absolute top-1 h-4 w-4 rounded-full bg-white ${
            checked ? "right-1" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}

function Panel({ shop }) {
  const { t } = useTranslation();
  const { filters, setCategory, toggleBrand, setPrice, setRating, setStock, setSale } = shop;

  const span = PRICE_MAX - PRICE_MIN;
  const left = ((filters.min - PRICE_MIN) / span) * 100;
  const width = ((filters.max - filters.min) / span) * 100;
  const mid = PRICE_MIN + span / 2;

  return (
    <div>
      <Group title={t("shop.filters.category", { defaultValue: "Category" })}>
        <div className="flex flex-wrap gap-2">
          {[{ id: "all", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filters.category === c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                filters.category === c.id
                  ? "border-primary bg-primary text-white"
                  : "border-border text-muted hover:border-primary hover:text-text"
              }`}
            >
              {c.id === "all"
                ? t("shop.all", { defaultValue: "All products" })
                : t(`categories.${c.id}`, { defaultValue: c.name })}
              {c.id !== "all" && ` (${categoryCounts[c.id] || 0})`}
            </button>
          ))}
        </div>
      </Group>

      <Group title={t("shop.filters.brand", { defaultValue: "Brand" })}>
        <div className="space-y-0.5">
          {brandList.map((b) => {
            const on = filters.brands.includes(b.slug);

            return (
              <button
                key={b.slug}
                type="button"
                onClick={() => toggleBrand(b.slug)}
                className="group flex w-full items-center gap-3 py-1.5 text-sm"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                    on
                      ? "border-primary bg-primary"
                      : "border-border group-hover:border-primary"
                  }`}
                >
                  {on && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    >
                      <FiCheck size={12} className="text-white" />
                    </motion.span>
                  )}
                </span>
                <span
                  className={
                    on ? "text-text" : "text-muted group-hover:text-text"
                  }
                >
                  {b.name}
                </span>
                <span className="ml-auto text-xs text-muted">{b.count}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title={t("shop.filters.price", { defaultValue: "Price" })}>
        <div className="mb-4 flex items-center justify-between font-heading text-lg font-bold">
          <Money value={filters.min} />
          <span className="text-muted">–</span>
          <Money value={filters.max} />
        </div>

        <div className="relative h-6">
          <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-border" />
          <div
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-linear-to-r from-primary to-glow"
            style={{ left: `${left}%`, width: `${width}%` }}
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={STEP}
            value={filters.min}
            aria-label="Minimum price"
            onChange={(e) =>
              setPrice(
                Math.min(Number(e.target.value), filters.max - STEP),
                filters.max
              )
            }
            style={{ zIndex: filters.min > mid ? 30 : 20 }}
            className={thumb}
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={STEP}
            value={filters.max}
            aria-label="Maximum price"
            onChange={(e) =>
              setPrice(
                filters.min,
                Math.max(Number(e.target.value), filters.min + STEP)
              )
            }
            style={{ zIndex: 25 }}
            className={thumb}
          />
        </div>
      </Group>

      <Group title={t("shop.filters.rating", { defaultValue: "Minimum rating" })}>
        <div className="flex flex-wrap gap-2">
          {[0, 4, 4.5].map((r) => {
            const on = filters.rating === r;

            return (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  on
                    ? "border-primary bg-primary text-white"
                    : "border-border text-muted hover:border-primary hover:text-text"
                }`}
              >
                {r === 0 ? (
                  t("shop.filters.any", { defaultValue: "Any" })
                ) : (
                  <>
                    <FiStar className={on ? "fill-current" : ""} />
                    {r.toFixed(1)}+
                  </>
                )}
              </button>
            );
          })}
        </div>
      </Group>

      <Group
        title={t("shop.filters.availability", { defaultValue: "Availability" })}
      >
        <Switch
          checked={filters.stock}
          onChange={setStock}
          label={t("shop.filters.stock", { defaultValue: "In stock only" })}
        />
        <Switch
          checked={filters.sale}
          onChange={setSale}
          label={t("shop.filters.sale", { defaultValue: "On sale" })}
        />
      </Group>
    </div>
  );
}

export default function Filters({ shop, open, onClose }) {
  const { t } = useTranslation();
  const { activeCount, reset, results } = shop;
  const controls = useDragControls();

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const resetButton = activeCount > 0 && (
    <button
      type="button"
      onClick={reset}
      className="text-sm font-semibold text-primary transition-colors hover:text-text"
    >
      {t("shop.filters.reset", { defaultValue: "Reset all" })}
    </button>
  );

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-border bg-surface/90 px-6 pb-2 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold">
              {t("shop.filters.title", { defaultValue: "Filters" })}
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                  {activeCount}
                </span>
              )}
            </h3>
            {resetButton}
          </div>
          <Panel shop={shop} />
        </div>
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              key="sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
              drag="y"
              dragControls={controls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120 || info.velocity.y > 600) onClose();
              }}
              className="fixed inset-x-0 bottom-0 z-[76] flex max-h-[88vh] flex-col [@media(max-height:500px)]:max-h-[100dvh] rounded-t-3xl border-t border-border bg-surface lg:hidden"
            >
              <div
                onPointerDown={(e) => controls.start(e)}
                className="touch-none px-5 pb-3 pt-3"
              >
                <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-border" />
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-heading text-lg font-bold">
                    {t("shop.filters.title", { defaultValue: "Filters" })}
                    {activeCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                        {activeCount}
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center gap-4">
                    {resetButton}
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={t("shop.filters.close", {
                        defaultValue: "Close",
                      })}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border"
                    >
                      <FiX />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5">
                <Panel shop={shop} />
              </div>

              <div className="border-t border-border p-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-full bg-accent py-3.5 font-semibold text-bg transition hover:brightness-110"
                >
                  {t("shop.filters.show", {
                    count: results.length,
                    defaultValue: "Show {{count}} results",
                  })}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}