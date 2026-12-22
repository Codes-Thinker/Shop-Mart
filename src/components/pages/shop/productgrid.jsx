import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiX } from "react-icons/fi";
import ProductCard from "../../common/productcard";
import {
  PRICE_MAX,
  PRICE_MIN,
  brandList,
} from "../../../hooks/useshopfilters";

function Scanner() {
  return (
    <motion.svg
      viewBox="0 0 120 120"
      className="h-28 w-28"
      animate={{ x: [-18, 18, -18], rotate: [-8, 8, -8] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <circle
        cx="52"
        cy="52"
        r="30"
        fill="none"
        strokeWidth="6"
        className="stroke-primary"
      />
      <circle cx="52" cy="52" r="22" className="fill-primary/10" />
      <line
        x1="75"
        y1="75"
        x2="104"
        y2="104"
        strokeWidth="9"
        strokeLinecap="round"
        className="stroke-accent"
      />
    </motion.svg>
  );
}

export default function ProductGrid({ shop }) {
  const { t } = useTranslation();
  const {
    filters,
    results,
    reset,
    setQuery,
    setCategory,
    toggleBrand,
    setPrice,
    setRating,
    setStock,
    setSale,
  } = shop;

  const chips = [];

  if (filters.q.trim()) {
    chips.push({
      id: "q",
      label: t("shop.chips.search", {
        q: filters.q.trim(),
        defaultValue: 'Search: "{{q}}"',
      }),
      remove: () => setQuery(""),
    });
  }
  if (filters.category !== "all") {
    chips.push({
      id: "cat",
      label: t(`categories.${filters.category}`, {
        defaultValue: filters.category,
      }),
      remove: () => setCategory("all"),
    });
  }
  filters.brands.forEach((slug) => {
    const b = brandList.find((x) => x.slug === slug);
    chips.push({
      id: `b-${slug}`,
      label: b?.name || slug,
      remove: () => toggleBrand(slug),
    });
  });
  if (filters.min !== PRICE_MIN || filters.max !== PRICE_MAX) {
    chips.push({
      id: "price",
      label: `$${filters.min} – $${filters.max}`,
      remove: () => setPrice(PRICE_MIN, PRICE_MAX),
    });
  }
  if (filters.rating) {
    chips.push({
      id: "rating",
      label: t("shop.chips.rating", {
        n: filters.rating,
        defaultValue: "{{n}}+ stars",
      }),
      remove: () => setRating(0),
    });
  }
  if (filters.stock) {
    chips.push({
      id: "stock",
      label: t("shop.filters.stock", { defaultValue: "In stock only" }),
      remove: () => setStock(false),
    });
  }
  if (filters.sale) {
    chips.push({
      id: "sale",
      label: t("shop.filters.sale", { defaultValue: "On sale" }),
      remove: () => setSale(false),
    });
  }

  const missingBrand = filters.brands.find(
    (s) => !brandList.some((b) => b.slug === s)
  );
  const missingName = missingBrand
    ? missingBrand.charAt(0).toUpperCase() + missingBrand.slice(1)
    : "";

  const signature =
    results.map((p) => p.id).join(",") + filters.view + filters.sort;

  const gridClass =
    filters.view === "list"
      ? "grid grid-cols-1 gap-4"
      : "grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3";

  return (
    <div className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <p className="mr-2 text-sm text-muted">
          {t("shop.showing", {
            count: results.length,
            defaultValue: "Showing {{count}} products",
          })}
        </p>

        <AnimatePresence initial={false}>
          {chips.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              onClick={c.remove}
              aria-label={`${t("shop.chips.remove", {
                defaultValue: "Remove filter",
              })}: ${c.label}`}
              className="group inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-primary/20"
            >
              {c.label}
              <FiX className="text-muted transition-colors group-hover:text-text" />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative overflow-x-clip">
        <motion.span
          key={signature}
          aria-hidden
          initial={{ x: "-120%", opacity: 0.8 }}
          animate={{ x: "420%", opacity: 0 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-y-0 left-0 z-40 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-primary/20 to-transparent"
        />

        {results.length > 0 ? (
          <motion.div layout className={`relative ${gridClass}`}>
            <AnimatePresence mode="popLayout">
              {results.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  view={filters.view}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-10 sm:py-20 text-center"
          >
            <Scanner />
            <h3 className="mt-6 font-heading text-2xl font-bold">
              {t("shop.empty.title", {
                defaultValue: "Nothing matches your filters",
              })}
            </h3>
            <p className="mt-2 max-w-md text-muted">
              {missingBrand
                ? t("shop.empty.brandText", {
                    brand: missingName,
                    defaultValue:
                      "We don't carry {{brand}} yet. Try another brand.",
                  })
                : t("shop.empty.text", {
                    defaultValue:
                      "Try removing a filter or searching for something else.",
                  })}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-full bg-accent px-7 py-3.5 font-semibold text-bg transition hover:brightness-110"
            >
              {t("shop.empty.reset", { defaultValue: "Reset filters" })}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}