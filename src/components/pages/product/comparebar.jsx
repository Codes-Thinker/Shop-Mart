import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { FiX } from "react-icons/fi";
import { products } from "../../../data/products";

export default function CompareBar({ ids, onRemove, onClear }) {
  const { t } = useTranslation();
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="fixed bottom-6 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-surface/90 px-4 py-3 backdrop-blur-xl"
        >
          <span className="hidden text-sm font-semibold sm:block">
            {t("product.compare.title", { defaultValue: "Compare" })} ({items.length}/3)
          </span>

          <div className="flex items-center gap-2">
            {items.map((p) => (
              <div key={p.id} className="relative">
                <img loading="lazy" decoding="async"
                  src={p.image}
                  alt={p.name}
                  onError={(e) => (e.target.style.display = "none")}
                  className="h-11 w-11 rounded-full border-2 border-accent object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemove(p.id)}
                  aria-label={t("product.compare.remove", { defaultValue: "Remove" })}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-bg text-xs text-text transition hover:bg-accent hover:text-bg"
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>

          <Link to="/compare" className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-bg">
            View
          </Link>

          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-muted transition-colors hover:text-accent"
          >
            {t("product.compare.clear", { defaultValue: "Clear" })}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}