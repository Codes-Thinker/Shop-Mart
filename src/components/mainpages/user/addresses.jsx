import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { FiMapPin, FiPhone, FiPlus, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";

const empty = { label: "", street: "", city: "", phone: "" };

export default function Addresses() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const storeKey = `sm_addresses_${user.email}`;

  const [list, setList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storeKey)) || [];
    } catch {
      return [];
    }
  });
  const [form, setForm] = useState(empty);

  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify(list));
  }, [list, storeKey]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const add = (e) => {
    e.preventDefault();
    if (!form.street.trim() || !form.city.trim()) return;
    setList((l) => [...l, { ...form, id: Date.now() }]);
    setForm(empty);
    toast.success(t("dash.addressAdded"));
  };

  const input =
    "w-full rounded-2xl border border-border bg-surface-2/40 px-4 py-3.5 outline-none transition-colors placeholder:text-muted/50 focus:border-accent";

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">
        {t("dash.addresses")}
      </h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence>
          {list.map((a) => (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-3xl border border-border bg-surface p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <FiMapPin />
                </span>
                <button
                  type="button"
                  onClick={() => setList((l) => l.filter((x) => x.id !== a.id))}
                  aria-label={t("dash.remove")}
                  className="text-muted transition-colors hover:text-red-400"
                >
                  <FiTrash2 />
                </button>
              </div>
              <p className="mt-4 font-semibold">{a.label || t("dash.addresses")}</p>
              <p className="mt-1 text-sm text-muted">
                {a.street}, {a.city}
              </p>
              {a.phone && (
                <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <FiPhone size={14} />
                  {a.phone}
                </p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {list.length === 0 && (
        <p className="text-muted">{t("dash.noAddresses")}</p>
      )}

      <form
        onSubmit={add}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6"
      >
        <h2 className="font-heading text-xl font-bold">{t("dash.addTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            value={form.label}
            onChange={set("label")}
            placeholder={t("dash.label")}
            className={input}
          />
          <input
            value={form.phone}
            onChange={set("phone")}
            placeholder={t("dash.phone")}
            className={input}
          />
          <input
            value={form.street}
            onChange={set("street")}
            placeholder={t("dash.street")}
            className={input}
          />
          <input
            value={form.city}
            onChange={set("city")}
            placeholder={t("dash.city")}
            className={input}
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3.5 font-semibold text-bg transition-transform hover:scale-[1.03]"
        >
          <FiPlus />
          {t("dash.add")}
        </button>
      </form>
    </div>
  );
}