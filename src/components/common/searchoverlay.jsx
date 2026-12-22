import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { products } from "../../data/products";
import { formatPrice } from "../../utils/helpers";

export default function SearchOverlay({ open, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => inputRef.current?.focus(), 200);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) =>
        `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  const close = () => {
    setQuery("");
    onClose();
  };

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/shop?search=${encodeURIComponent(q)}`);
    close();
  };

  const goTo = (id) => {
    navigate(`/product/${id}`);
    close();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[70] overflow-y-auto bg-bg/90 px-4 backdrop-blur-2xl"
        >
          <button
            onClick={close}
            aria-label={t("search.close")}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-border text-text transition-colors hover:border-accent hover:text-accent sm:right-8 sm:top-8"
          >
            <FiX size={20} />
          </button>

          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="mx-auto mt-24 sm:mt-28 max-w-3xl pb-10 sm:pb-16"
          >
            <form
              onSubmit={submit}
              className="flex items-center gap-4 border-b-2 border-border pb-4 focus-within:border-accent"
            >
              <FiSearch size={26} className="shrink-0 text-accent" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search.placeholder")}
                className="w-full bg-transparent font-heading text-xl font-semibold text-text outline-none placeholder:text-muted/60 sm:text-3xl"
              />
            </form>

            <div className="mt-8">
              {query.trim() && results.length === 0 && (
                <p className="text-muted">
                  {t("search.noResults", { query: query.trim() })}
                </p>
              )}

              {results.length > 0 && (
                <>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
                    {t("search.suggestions")}
                  </p>
                  <ul className="space-y-2">
                    {results.map((p, i) => (
                      <motion.li
                        key={p.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <button
                          onClick={() => goTo(p.id)}
                          className="group flex w-full items-center gap-4 rounded-2xl border border-transparent p-3 text-left transition-colors hover:border-border hover:bg-surface"
                        >
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                            <img loading="lazy" decoding="async"
                              src={p.image}
                              alt={p.name}
                              onError={(e) => (e.target.style.display = "none")}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{p.name}</p>
                            <p className="text-sm text-muted">
                              {t(`categories.${p.category}`, {
                                defaultValue: p.category,
                              })}
                            </p>
                          </div>
                          <span className="font-semibold text-accent">
                            {formatPrice(p.price)}
                          </span>
                          <FiArrowRight className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                </>
              )}

              {query.trim() && (
                <p className="mt-6 text-sm text-muted">{t("search.hint")}</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}