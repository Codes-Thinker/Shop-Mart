import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiGrid, FiLogOut, FiPackage, FiUser } from "react-icons/fi";
import { useAuth } from "../../context/authcontext";

const items = [
  { to: "/dashboard", icon: FiGrid, key: "nav.dashboard" },
  { to: "/dashboard/orders", icon: FiPackage, key: "nav.orders" },
  { to: "/dashboard/profile", icon: FiUser, key: "nav.profile" },
];

export default function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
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
        onClick={() => setOpen((o) => !o)}
        aria-label={user.name}
        className="flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-linear-to-br from-primary to-glow font-heading text-sm font-bold uppercase text-white"
      >
        {user.name.charAt(0)}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full mt-3 w-56 origin-top-right rounded-2xl border border-border bg-surface p-2 shadow-2xl"
          >
            <div className="border-b border-border px-3 pb-3 pt-2">
              <p className="truncate text-sm font-semibold capitalize">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>

            <div className="py-2">
              {items.map(({ to, icon: Icon, key }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text"
                >
                  <Icon size={16} />
                  {t(key)}
                </Link>
              ))}
            </div>

            <button
              onClick={() => {
                logout();
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl border-t border-border px-3 py-2.5 text-sm text-muted transition-colors hover:text-accent"
            >
              <FiLogOut size={16} />
              {t("nav.logout")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}