import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiCheck,
  FiChevronDown,
  FiGrid,
  FiList,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import { SORTS } from "../../../hooks/useshopfilters";

function Sort({ value, onChange }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-surface/60 px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary"
      >
        <span className="hidden text-muted sm:inline">
          {t("shop.sort.label", { defaultValue: "Sort by" })}:
        </span>
        {t(`shop.sort.${value}`, { defaultValue: value })}
        <FiChevronDown
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full z-40 mt-2 w-56 origin-top-right rounded-2xl border border-border bg-surface p-1.5 shadow-2xl"
          >
            {SORTS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(s);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-surface-2 ${
                    value === s ? "text-text" : "text-muted"
                  }`}
                >
                  {t(`shop.sort.${s}`, { defaultValue: s })}
                  {value === s && <FiCheck className="text-primary" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function ViewToggle({ value, onChange }) {
  const { t } = useTranslation();
  const items = [
    { id: "grid", icon: FiGrid },
    { id: "list", icon: FiList },
  ];

  return (
    <div className="hidden rounded-full border border-border bg-surface/60 p-0.5 sm:flex">
      {items.map(({ id, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-label={t(`shop.view.${id}`, { defaultValue: id })}
          className="relative flex h-9 w-9 items-center justify-center rounded-full"
        >
          {value === id && (
            <motion.span
              layoutId="view-pill"
              className="absolute inset-0 rounded-full bg-primary"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <Icon
            className={`relative ${value === id ? "text-white" : "text-muted"}`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Toolbar({ shop, onOpenFilters }) {
  const { t } = useTranslation();
  const { filters, activeCount, setQuery, setSort, setView } = shop;
  const [value, setValue] = useState(filters.q);

  useEffect(() => {
    setValue(filters.q);
  }, [filters.q]);

  useEffect(() => {
    if (value === filters.q) return;
    const id = setTimeout(() => setQuery(value), 250);
    return () => clearTimeout(id);
  }, [value]);

  return (
    <div className="sticky top-16 z-30 border-b border-border/60 bg-bg/80 backdrop-blur-xl lg:top-20">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="relative min-w-0 basis-full sm:max-w-sm sm:flex-1 sm:basis-auto">
          <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t("shop.searchPlaceholder", {
              defaultValue: "Search products...",
            })}
            className="w-full rounded-full border border-border bg-surface/60 py-2.5 pl-11 pr-10 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-primary"
          />
          {value && (
            <button
              type="button"
              onClick={() => setValue("")}
              aria-label={t("shop.clearSearch", {
                defaultValue: "Clear search",
              })}
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-text"
            >
              <FiX />
            </button>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenFilters}
            className="relative flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-surface/60 px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary lg:hidden"
          >
            <FiSliders />
            {t("shop.filters.button", { defaultValue: "Filters" })}
            {activeCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </button>

          <Sort value={filters.sort} onChange={setSort} />
          <ViewToggle value={filters.view} onChange={setView} />
        </div>
      </div>
    </div>
  );
}