import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowRight,
  FiChevronDown,
  FiHeart,
  FiMenu,
  FiSearch,
  FiShoppingBag,
  FiX,
} from "react-icons/fi";
import { categories } from "../../data/categories";
import { useAuth } from "../../context/authcontext";
import { useCart } from "../../context/cartcontext";
import { useWishlist } from "../../context/wishlistcontext";
import Logo from "./logo";
import LanguageSwitcher from "./languageswitcher";
import MagneticButton from "./magneticbutton";
import UserMenu from "./usermenu";
import SearchOverlay from "./searchoverlay";

const links = [
  { to: "/", key: "nav.home" },
  { to: "/shop", key: "nav.shop", mega: true },
  { to: "/about", key: "nav.about" },
  { to: "/contact", key: "nav.contact" },
];

const iconClass =
  "relative flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-surface/60 text-text transition-colors hover:border-accent hover:text-accent";

function Badge({ count }) {
  if (!count) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 1.9 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-bg"
    >
      {count}
    </motion.span>
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { isLoggedIn, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const { count: wishCount } = useWishlist();
  const { scrollY } = useScroll();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 20);
  });

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled
            ? "border-b border-border/60 bg-bg/70 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <div
                key={link.to}
                className="relative"
                onMouseEnter={() => link.mega && setMegaOpen(true)}
                onMouseLeave={() => link.mega && setMegaOpen(false)}
              >
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  className={({ isActive }) =>
                    `relative flex items-center gap-1 px-4 py-2 text-sm font-medium transition-colors ${
                      isActive ? "text-text" : "text-muted hover:text-text"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {t(link.key)}
                      {link.mega && (
                        <FiChevronDown
                          size={14}
                          className={`transition-transform ${
                            megaOpen ? "rotate-180" : ""
                          }`}
                        />
                      )}
                      {isActive && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-accent"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                        />
                      )}
                    </>
                  )}
                </NavLink>

                {link.mega && (
                  <AnimatePresence>
                    {megaOpen && (
                      <div className="absolute left-1/2 top-full w-[640px] -translate-x-1/2 pt-4">
                        <motion.div
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 14 }}
                          transition={{ duration: 0.25 }}
                          className="rounded-3xl border border-border bg-surface/95 p-4 shadow-2xl backdrop-blur-xl"
                        >
                          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-muted">
                            {t("nav.browseCategories")}
                          </p>
                          <div className="grid grid-cols-2 gap-1">
                            {categories.map((c) => (
                              <Link
                                key={c.id}
                                to={`/shop?category=${c.id}`}
                                className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-surface-2"
                              >
                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-bg">
                                  <img loading="lazy" decoding="async"
                                    src={c.image}
                                    alt={c.name}
                                    onError={(e) =>
                                      (e.target.style.display = "none")
                                    }
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                  />
                                </div>
                                <span className="text-sm font-medium text-muted transition-colors group-hover:text-text">
                                  {t(`categories.${c.id}`, {
                                    defaultValue: c.name,
                                  })}
                                </span>
                              </Link>
                            ))}
                          </div>
                          <Link
                            to="/shop"
                            className="mt-3 flex items-center justify-between rounded-2xl bg-bg px-4 py-3 text-sm font-semibold text-accent transition-colors hover:bg-bg/60"
                          >
                            {t("nav.allProducts")}
                            <FiArrowRight />
                          </Link>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <MagneticButton>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label={t("nav.search")}
                className={iconClass}
              >
                <FiSearch size={18} />
              </button>
            </MagneticButton>

            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>

            <div className="hidden sm:block">
            <MagneticButton>
              <Link
                to="/wishlist"
                aria-label={t("nav.wishlist")}
                className={iconClass}
              >
                <FiHeart size={18} />
                <Badge count={wishCount} />
              </Link>
            </MagneticButton>
            </div>

            <MagneticButton>
              <button
                onClick={openCart}
                aria-label={t("nav.cart")}
                className={iconClass}
              >
                <FiShoppingBag size={18} />
                <Badge count={totalItems} />
              </button>
            </MagneticButton>

            {isLoggedIn ? (
              <div className="hidden sm:block">
                <UserMenu />
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:brightness-110 sm:inline-flex"
              >
                {t("nav.login")}
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(true)}
              aria-label={t("nav.menu")}
              className={`${iconClass} lg:hidden`}
            >
              <FiMenu size={18} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bg px-6 pb-8 pt-4 lg:hidden"
          >
            <div className="flex h-12 items-center justify-between">
              <Logo />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label={t("search.close")}
                className={iconClass}
              >
                <FiX size={20} />
              </button>
            </div>

            <nav className="mt-10 flex flex-1 flex-col gap-1 [@media(max-height:500px)]:mt-3 [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:content-start">
              {links.map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.08, duration: 0.4 }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === "/"}
                    className={({ isActive }) =>
                      `block py-3 font-heading text-4xl font-bold [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-2xl ${
                        isActive ? "text-accent" : "text-text"
                      }`
                    }
                  >
                    {t(link.key)}
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="space-y-4"
            >
              <Link to="/wishlist" className="flex items-center justify-between rounded-full border border-border px-5 py-3 font-semibold sm:hidden">
                <span className="flex items-center gap-3">
                  <FiHeart /> {t("nav.wishlist")}
                </span>
                <span className="text-accent">{wishCount}</span>
              </Link>
              <div className="flex justify-center">
                <LanguageSwitcher />
              </div>
              {isLoggedIn ? (
                <div className="flex gap-3">
                  <Link
                    to="/dashboard"
                    className="flex-1 rounded-full bg-accent py-3 text-center font-semibold text-bg"
                  >
                    {t("nav.dashboard")}
                  </Link>
                  <button
                    onClick={logout}
                    className="flex-1 rounded-full border border-border py-3 font-semibold"
                  >
                    {t("nav.logout")}
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    className="flex-1 rounded-full bg-accent py-3 text-center font-semibold text-bg"
                  >
                    {t("nav.login")}
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 rounded-full border border-border py-3 text-center font-semibold"
                  >
                    {t("nav.register")}
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}