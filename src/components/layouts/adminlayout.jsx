import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiBell,
  FiBox,
  FiExternalLink,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiTag,
  FiUsers,
  FiX,
} from "react-icons/fi";
import Logo from "../common/logo";
import ScrollToTop from "../common/scrolltotop";
import { Initials } from "../pages/admin/ui";
import { useAuth } from "../../context/authcontext";
import { getOrders } from "../../data/admindata";
import { ADMIN_PATH } from "../../routes/adminpath";

const NAV = [
  { to: ADMIN_PATH, label: "Dashboard", icon: FiGrid, end: true },
  { to: `${ADMIN_PATH}/orders`, label: "Orders", icon: FiPackage },
  { to: `${ADMIN_PATH}/products`, label: "Products", icon: FiBox },
  { to: `${ADMIN_PATH}/categories`, label: "Categories", icon: FiTag },
  { to: `${ADMIN_PATH}/customers`, label: "Customers", icon: FiUsers },
];

function Sidebar({ pillId, pending, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await navigate("/");
    logout();
  };

  const item =
    "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:text-text";

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <div className="flex items-center justify-between gap-3 px-2 py-2">
        <Logo />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
          >
            <FiX />
          </button>
        )}
      </div>

      <nav className="mt-8 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose} className="block">
            {({ isActive }) => (
              <span
                className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? "text-bg" : "text-muted hover:text-text"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={pillId}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-accent"
                  />
                )}
                <Icon size={18} className="relative" />
                <span className="relative">{label}</span>
                {label === "Orders" && pending > 0 && (
                  <span
                    className={`relative ms-auto rounded-full px-2 py-0.5 text-xs font-bold ${
                      isActive ? "bg-bg/20" : "bg-surface-2"
                    }`}
                  >
                    {pending}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1 border-t border-border pt-4">
        <Link to="/" className={item}>
          <FiExternalLink size={18} /> View store
        </Link>
        <button type="button" onClick={signOut} className={item}>
          <FiLogOut size={18} /> Log out
        </button>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-surface-2/60 p-3">
          <Initials name={user?.name || "Admin"} className="h-10 w-10 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold capitalize">
              {user?.name || "Admin"}
            </p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const pending = useMemo(
    () => getOrders().filter((o) => o.status === "processing").length,
    [pathname]
  );

  useEffect(() => {
    const prev = document.title;
    document.title = "Shop-Mart HQ";
    return () => {
      document.title = prev;
    };
  }, []);

  // while the drawer is open: lock page scroll, close on Escape or desktop width
  useEffect(() => {
    if (!open) return undefined;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onWide = (e) => e.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <div className="relative min-h-screen bg-bg">
      <ScrollToTop />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[38rem]"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 15% 0%, color-mix(in srgb, var(--color-primary) 45%, transparent), transparent 70%), linear-gradient(to bottom, transparent 60%, var(--color-bg))",
        }}
      />

      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-surface lg:block">
        <Sidebar pillId="admin-pill-desktop" pending={pending} />
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 h-full w-full bg-black/60"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="relative h-full w-72 max-w-[85vw] border-r border-border bg-surface"
            >
              <Sidebar
                pillId="admin-pill-mobile"
                pending={pending}
                onClose={() => setOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-bg/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden"
          >
            <FiMenu />
          </button>
          <p className="font-heading font-bold">
            {[...NAV].reverse().find((n) => pathname === n.to || pathname.startsWith(`${n.to}/`))?.label || "Admin"}
          </p>
          <Link
            to={`${ADMIN_PATH}/orders`}
            aria-label={`${pending} orders to process`}
            className="relative ms-auto flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <FiBell />
            {pending > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-bg">
                {pending}
              </span>
            )}
          </Link>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-[1400px] px-4 pb-24 pt-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}