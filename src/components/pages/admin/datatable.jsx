import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, useReducedMotion } from "framer-motion";
import { FiCheck, FiChevronDown, FiSearch, FiX } from "react-icons/fi";

const PAGE = 25;
const field = "h-12 rounded-full border border-border bg-surface px-5 text-sm outline-none focus:border-accent focus-visible:border-accent";
export const primary = "h-12 rounded-full bg-accent px-6 text-sm font-semibold text-bg transition hover:brightness-110";

export const TONES = {
  amber: { text: "text-amber-300", tile: "bg-amber-400/15 text-amber-300", bar: "bg-amber-400", on: "border-amber-400 bg-amber-400/10", hover: "hover:border-amber-400 hover:shadow-amber-400/20" },
  sky: { text: "text-sky-300", tile: "bg-sky-400/15 text-sky-300", bar: "bg-sky-400", on: "border-sky-400 bg-sky-400/10", hover: "hover:border-sky-400 hover:shadow-sky-400/20" },
  emerald: { text: "text-emerald-300", tile: "bg-emerald-400/15 text-emerald-300", bar: "bg-emerald-400", on: "border-emerald-400 bg-emerald-400/10", hover: "hover:border-emerald-400 hover:shadow-emerald-400/20" },
  rose: { text: "text-rose-300", tile: "bg-rose-400/15 text-rose-300", bar: "bg-rose-400", on: "border-rose-400 bg-rose-400/10", hover: "hover:border-rose-400 hover:shadow-rose-400/20" },
};

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

export function Menu({ label, value, options, onChange, className = field }) {
  const [pos, setPos] = useState(null);
  const button = useRef(null);
  const list = useRef(null);
  const current = options.find(([v]) => v === value);

  const close = (refocus) => {
    setPos(null);
    if (refocus) button.current.focus();
  };

  const toggle = () => {
    if (pos) return setPos(null);
    const r = button.current.getBoundingClientRect();
    const height = Math.min(options.length * 40 + 14, 288);
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - 232)),
      top: r.bottom + height + 8 > window.innerHeight ? Math.max(8, r.top - height - 6) : r.bottom + 6,
    });
  };

  useEffect(() => {
    if (!pos) return;
    (list.current.querySelector('[aria-selected="true"]') || list.current.querySelector("button"))?.focus();
    const outside = (e) => {
      if (!list.current?.contains(e.target) && !button.current?.contains(e.target)) setPos(null);
    };
    const events = ["pointerdown", "scroll", "resize"];
    events.forEach((n) => window.addEventListener(n, outside, true));
    return () => events.forEach((n) => window.removeEventListener(n, outside, true));
  }, [pos]);

  const keys = (e) => {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = [...list.current.querySelectorAll("button")];
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus();
    }
  };

  return (
    <>
      <button ref={button} type="button" onClick={toggle} aria-haspopup="listbox" aria-expanded={!!pos} aria-label={label}
        className={`${className} inline-flex items-center justify-between gap-3 capitalize`}>
        {current?.[1]}
        <FiChevronDown className={`shrink-0 transition ${pos ? "rotate-180" : ""}`} />
      </button>
      {pos && createPortal(
        <div ref={list} role="listbox" style={pos} onKeyDown={keys}
          className="fixed z-[100] max-h-72 w-56 overflow-y-auto [scrollbar-color:#474b6b_transparent] [scrollbar-width:thin] rounded-2xl border border-border bg-surface p-1.5 shadow-2xl shadow-black/60">
          {options.map(([v, l]) => (
            <button key={v} type="button" role="option" aria-selected={v === value}
              onClick={() => { onChange(v); close(true); }}
              className={`flex h-10 w-full items-center justify-between rounded-xl px-3 text-left text-sm capitalize outline-none hover:bg-surface-2 focus:bg-surface-2 ${v === value ? "font-semibold text-accent" : ""}`}>
              {l}
              {v === value && <FiCheck />}
            </button>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}

function Count({ value }) {
  const still = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    const run = animate(0, value, { duration: still ? 0 : 0.8, onUpdate: (v) => setN(Math.round(v)) });
    return () => run.stop();
  }, [value, still]);
  return n;
}

export function RemoveButton({ onConfirm, label }) {
  const [armed, setArmed] = useState(false);
  return (
    <button type="button" aria-label={label} onBlur={() => setArmed(false)}
      onClick={(e) => { e.currentTarget.focus(); armed ? onConfirm() : setArmed(true); }}
      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${armed ? "border-red-400 bg-red-400 text-bg" : "border-border text-red-300 hover:border-red-400 hover:bg-red-400/10"}`}>
      {armed ? "Confirm?" : "Remove"}
    </button>
  );
}

function FormSelect({ name, label, options }) {
  const [value, setValue] = useState(options[0] ?? "");
  return (
    <div className="text-sm text-muted">
      {label}
      <input type="hidden" name={name} value={value} />
      <Menu label={label} value={value} onChange={setValue} options={options.map((o) => [o, o.replace(/-/g, " ")])}
        className={`${field} mt-1 w-full text-text`} />
    </div>
  );
}

export function FormModal({ title, fields, onSave, onClose }) {
  const submit = (e) => {
    e.preventDefault();
    onSave(Object.fromEntries(new FormData(e.currentTarget)));
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <form onSubmit={submit} className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border border-border bg-surface p-6">
        <h2 className="font-heading text-xl font-bold">{title}</h2>
        {fields.map(({ name, label, options, ...rest }, i) => options ? (
          <FormSelect key={name} name={name} label={label} options={options} />
        ) : (
          <label key={name} className="block text-sm text-muted">
            {label}
            <input name={name} autoFocus={i === 0} required={name !== "image"} {...rest} className={`${field} mt-1 w-full text-base text-text sm:text-sm`} />
          </label>
        ))}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 text-sm text-muted hover:text-text">Cancel</button>
          <button type="submit" className={primary}>Save</button>
        </div>
      </form>
    </div>
  );
}

export default function DataTable({ title, text, actions, cards, rows, columns, search, filters = [], sorts = [], rowKey, placeholder }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState({});
  const [sort, setSort] = useState(0);
  const [page, setPage] = useState(0);

  const term = q.trim().toLowerCase();
  const shown = rows.filter(
    (r) => search(r).toLowerCase().includes(term) &&
      filters.every((f) => !picked[f.key] || f.test(r, picked[f.key]))
  );
  if (sorts[sort]) shown.sort(sorts[sort][1]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const current = Math.min(page, pages - 1);
  const dirty = q || Object.values(picked).some(Boolean);

  const apply = (next) => {
    setPicked(next);
    setPage(0);
  };
  const reset = () => {
    setQ("");
    apply({});
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-[2rem] border border-border bg-linear-to-r from-primary/30 via-surface to-surface p-6 sm:p-8">
        <div>
          <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">{actions?.(shown)}</div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, count, key, value, tone, icon: Icon }) => {
          const t = TONES[tone];
          const on = key ? picked[key] === value : !dirty;
          const share = rows.length ? (count / rows.length) * 100 : 0;
          return (
            <button key={label} type="button" aria-pressed={on}
              onClick={() => (key ? apply({ ...picked, [key]: on ? "" : value }) : reset())}
              className={`rounded-3xl border p-4 text-left shadow-lg shadow-transparent transition duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-accent ${t.hover} ${on ? t.on : "border-border bg-surface"}`}>
              <span className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${t.tile}`}><Icon /></span>
                <span className={`text-xs font-semibold ${t.text}`}>{Math.round(share)}%</span>
              </span>
              <span className="mt-3 block font-heading text-4xl font-extrabold"><Count value={count} /></span>
              <span className="block text-sm text-muted">{label}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-2">
                <motion.span initial={{ width: 0 }} animate={{ width: `${share}%` }} transition={{ duration: 1, ease: "easeOut" }} className={`block h-full rounded-full ${t.bar}`} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-surface/60 p-3">
        <label className="flex h-12 min-w-0 flex-1 basis-64 items-center gap-3 rounded-full border border-border bg-surface px-5 focus-within:border-accent">
          <FiSearch className="shrink-0 text-muted" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={placeholder}
            className="w-full min-w-0 bg-transparent text-base outline-none sm:text-sm" />
        </label>
        {filters.map((f) => (
          <Menu key={f.key} label={f.label} value={picked[f.key] || ""} onChange={(v) => apply({ ...picked, [f.key]: v })}
            options={[["", `${f.label}: All`], ...f.options]} />
        ))}
        <Menu label="Sort by" value={sort} onChange={setSort} options={sorts.map(([l], i) => [i, `Sort: ${l}`])} />
        {dirty && (
          <button type="button" onClick={reset} className="flex h-12 items-center gap-2 px-3 text-sm text-muted hover:text-accent">
            <FiX /> Clear filters
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-surface/90">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border bg-surface-2/40 text-xs text-muted">
            <tr>{columns.map(([head]) => <th key={head} className="px-5 py-4 font-semibold">{head}</th>)}</tr>
          </thead>
          <tbody>
            {shown.slice(current * PAGE, (current + 1) * PAGE).map((r, n) => (
              <motion.tr key={rowKey(r)} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.04 }} className="group border-b border-border/60 transition-colors last:border-0 hover:bg-surface-2/50">
                {columns.map(([head, cell], i) => (
                  <td key={head} className="relative h-[68px] px-5 py-3">
                    {i === 0 && <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-accent opacity-0 transition group-hover:opacity-100" />}
                    {cell(r)}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="py-12 text-center text-muted">Nothing matches. Clear the filters to see everything.</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>{shown.length} results, page {current + 1} of {pages}</span>
        <div className="flex gap-2">
          {[["Previous", -1], ["Next", 1]].map(([label, step]) => (
            <button key={label} type="button" disabled={current + step < 0 || current + step >= pages}
              onClick={() => setPage(current + step)} className={`${field} enabled:hover:border-accent disabled:opacity-40`}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}