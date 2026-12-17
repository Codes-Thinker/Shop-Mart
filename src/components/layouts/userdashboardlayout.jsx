import { NavLink, Outlet, useLocation } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiGrid,
  FiHeart,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../context/authcontext";

const links = [
  { to: "/dashboard", end: true, icon: FiGrid, key: "nav.dashboard" },
  { to: "/dashboard/orders", icon: FiPackage, key: "nav.orders" },
  { to: "/dashboard/addresses", icon: FiMapPin, key: "dash.addresses" },
  { to: "/dashboard/profile", icon: FiUser, key: "nav.profile" },
  { to: "/wishlist", icon: FiHeart, key: "dash.wishlist" },
];

export default function UserDashboardLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const link = ({ isActive }) =>
    `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
      isActive
        ? "bg-accent text-bg"
        : "text-muted hover:bg-surface-2 hover:text-text"
    }`;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-8 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
      <aside className="mb-8 lg:mb-0">
        <div className="rounded-3xl border border-border bg-surface p-4 lg:sticky lg:top-28">
          <div className="mb-4 flex items-center gap-3 border-b border-border pb-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-glow font-heading font-bold uppercase text-white">
              {user.name.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold capitalize">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>

          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {links.map(({ to, end, icon: Icon, key }) => (
              <NavLink key={to} to={to} end={end} className={link}>
                <Icon size={16} />
                {t(key)}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={logout}
              className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-accent lg:mt-2 lg:border-t lg:border-border lg:pt-4"
            >
              <FiLogOut size={16} />
              {t("nav.logout")}
            </button>
          </nav>
        </div>
      </aside>

      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="min-w-0"
      >
        <Outlet />
      </motion.div>
    </main>
  );
}