import { Suspense } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import PageLoader from "../common/pageloader";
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
import { useWishlist } from "../../context/wishlistcontext";
import { orders, syncOrders } from "../../data/orders";
import AvatarRing from "../common/avatarring";

export default function UserDashboardLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  syncOrders(user.email);
  const { count } = useWishlist();
  const { pathname } = useLocation();

  const links = [
    { to: "/dashboard", end: true, icon: FiGrid, key: "nav.dashboard" },
    {
      to: "/dashboard/orders",
      icon: FiPackage,
      key: "nav.orders",
      badge: orders.length,
    },
    { to: "/dashboard/addresses", icon: FiMapPin, key: "dash.addresses" },
    {
      to: "/dashboard/wishlist",
      icon: FiHeart,
      key: "dash.wishlist",
      badge: count,
    },
    { to: "/dashboard/profile", icon: FiUser, key: "nav.profile" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-12 sm:pb-24 pt-24 sm:pt-28 sm:px-8 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-10">
      <aside className="mb-8 lg:mb-0">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-4 lg:sticky lg:top-28">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-primary/30 blur-3xl"
          />

          <div className="relative mb-4 flex items-center gap-3 border-b border-border pb-4">
            <AvatarRing name={user.name} size={52} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold capitalize">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>

          <nav className="relative grid grid-cols-3 gap-1 lg:flex lg:flex-col">
            {links.map(({ to, end, icon: Icon, key, badge }) => (
              <NavLink key={to} to={to} end={end} className="min-w-0">
                {({ isActive }) => (
                  <span
                    className={`relative flex h-full flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center text-xs font-medium transition-colors lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:text-left lg:text-sm ${
                      isActive ? "text-bg" : "text-muted hover:text-text"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="dash-pill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-accent"
                      />
                    )}
                    <Icon size={16} className="relative" />
                    <span className="relative">{t(key)}</span>
                    {badge > 0 && (
                      <span
                        className={`absolute right-1 top-1 rounded-full px-1.5 py-0.5 lg:relative lg:right-auto lg:top-auto lg:ms-auto lg:px-2 text-xs font-bold ${
                          isActive ? "bg-bg/20 text-bg" : "bg-surface-2 text-muted"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={logout}
              className="flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-xs font-medium text-muted transition-colors hover:text-accent lg:mt-2 lg:flex-row lg:gap-3 lg:px-4 lg:text-sm lg:border-t lg:border-border lg:pt-4"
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
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </motion.div>
    </main>
  );
}