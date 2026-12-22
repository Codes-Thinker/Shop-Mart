import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowRight,
  FiChevronRight,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTag,
  FiTrash2,
  FiTruck,
  FiX,
} from "react-icons/fi";
import { useCart } from "../../context/cartcontext";
import { formatPrice } from "../../utils/helpers";

const ease = [0.22, 1, 0.36, 1];
const FREE_SHIPPING = 50;
const SHIPPING_FEE = 10;
const COUPONS = { SAVE10: 0.1, WELCOME15: 0.15 };

const loadCoupon = () => {
  try {
    const saved = localStorage.getItem("sm_coupon");
    return saved && COUPONS[saved] ? saved : "";
  } catch {
    return "";
  }
};

function Money({ value }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatPrice(v));

  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.8, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}

function Row({ item, onQty, onRemove, removeLabel }) {
  const stepper =
    "flex h-9 w-9 items-center justify-center transition-colors hover:text-accent";

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.45, ease }}
      className="group flex flex-wrap items-center gap-4 rounded-3xl border border-border bg-surface/60 p-4 transition-colors hover:border-accent/50 sm:flex-nowrap sm:gap-6 sm:p-5"
    >
      <Link
        to={`/product/${item.id}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface-2 sm:h-28 sm:w-28"
      >
        <img loading="lazy" decoding="async"
          src={item.image}
          alt={item.name}
          onError={(e) => (e.target.style.display = "none")}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          to={`/product/${item.id}`}
          className="line-clamp-2 font-heading text-lg font-bold transition-colors hover:text-accent"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-muted">{formatPrice(item.price)}</p>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center rounded-full border border-border bg-surface">
            <button
              type="button"
              onClick={() => onQty(item.id, item.qty - 1)}
              aria-label="-"
              className={stepper}
            >
              <FiMinus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold">
              {item.qty}
            </span>
            <button
              type="button"
              onClick={() => onQty(item.id, Math.min(10, item.qty + 1))}
              aria-label="+"
              className={stepper}
            >
              <FiPlus size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:flex-col sm:items-end sm:justify-between sm:self-stretch">
        <span className="font-heading text-xl font-bold text-accent">
          {formatPrice(item.price * item.qty)}
        </span>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={removeLabel}
          className="tap flex items-center gap-2 text-sm text-muted transition-colors hover:text-red-400"
        >
          <FiTrash2 />
          {removeLabel}
        </button>
      </div>
    </motion.li>
  );
}

export default function Cart() {
  const { t } = useTranslation();
  const { items, totalItems, subtotal, updateQty, removeFromCart, clearCart } =
    useCart();
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(loadCoupon);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    try {
      if (coupon) localStorage.setItem("sm_coupon", coupon);
      else localStorage.removeItem("sm_coupon");
    } catch {
      return;
    }
  }, [coupon]);

  const discount = coupon ? subtotal * COUPONS[coupon] : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);

  const applyCoupon = (e) => {
    e.preventDefault();
    const value = code.trim().toUpperCase();
    if (COUPONS[value]) {
      setCoupon(value);
      setCode("");
      setError(false);
    } else {
      setError(true);
    }
  };

  const line = "flex items-center justify-between text-sm";

  return (
    <main className="mx-auto max-w-7xl px-4 pb-12 sm:pb-24 pt-24 sm:pt-28 sm:px-6 lg:px-8">
      <motion.nav
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-muted"
      >
        <Link to="/" className="inline-block py-2 transition-colors hover:text-text">
          {t("nav.home")}
        </Link>
        <FiChevronRight className="text-xs" />
        <span className="text-text">{t("cart.title")}</span>
      </motion.nav>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6, ease }}
        className="mt-6 flex flex-wrap items-end justify-between gap-4"
      >
        <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
          {t("cart.title")}
        </h1>
        {items.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="rounded-full border border-border bg-surface/60 px-4 py-2 text-sm text-muted">
              {t("cartPage.items", { count: totalItems })}
            </span>
            <button
              type="button"
              onClick={clearCart}
              className="tap text-sm text-muted underline-offset-4 transition-colors hover:text-red-400 hover:underline"
            >
              {t("cartPage.clear")}
            </button>
          </div>
        )}
      </motion.div>

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease }}
          className="mt-8 sm:mt-12 flex flex-col items-center rounded-3xl border border-dashed border-border bg-surface/40 px-6 py-10 sm:py-20 text-center"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 text-accent"
          >
            <FiShoppingBag size={40} />
          </motion.div>
          <h2 className="mt-6 font-heading text-2xl font-bold">
            {t("cart.empty")}
          </h2>
          <p className="mt-2 max-w-md text-muted">{t("cart.emptyText")}</p>
          <Link
            to="/shop"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-bg transition-transform hover:scale-105"
          >
            {t("cart.continue")}
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      ) : (
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  onQty={updateQty}
                  onRemove={removeFromCart}
                  removeLabel={t("cart.remove")}
                />
              ))}
            </AnimatePresence>

            <motion.li
              layout
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
              >
                <FiArrowRight className="rotate-180 transition-transform group-hover:-translate-x-1" />
                {t("cart.continue")}
              </Link>
            </motion.li>
          </ul>

          <motion.aside
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease }}
            className="space-y-5 rounded-3xl border border-border bg-surface/60 p-6 lg:sticky lg:top-28"
          >
            <div>
              <div className="flex items-center gap-2 text-sm">
                <FiTruck className="text-accent" />
                <span>
                  {remaining > 0
                    ? t("cartPage.freeLeft", { amount: formatPrice(remaining) })
                    : t("cartPage.freeDone")}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
            </div>

            <form onSubmit={applyCoupon}>
              <div className="flex items-center gap-2 rounded-full border border-border bg-surface pl-4 transition-colors focus-within:border-accent">
                <FiTag className="shrink-0 text-muted" />
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(false);
                  }}
                  placeholder={t("cartPage.couponPlaceholder")}
                  className="w-full min-w-0 bg-transparent py-3 text-sm outline-none placeholder:text-muted/60"
                />
                <button
                  type="submit"
                  className="m-1 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-bg transition-transform hover:scale-105"
                >
                  {t("cartPage.apply")}
                </button>
              </div>
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 pl-4 text-sm text-red-400"
                  >
                    {t("cartPage.invalidCoupon")}
                  </motion.p>
                )}
              </AnimatePresence>
              {coupon && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-sm text-accent">
                  {coupon} -{Math.round(COUPONS[coupon] * 100)}%
                  <button
                    type="button"
                    onClick={() => setCoupon("")}
                    aria-label={t("cart.remove")}
                    className="transition-transform hover:scale-125"
                  >
                    <FiX />
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-3 border-t border-border pt-5">
              <div className={line}>
                <span className="text-muted">{t("cart.subtotal")}</span>
                <Money value={subtotal} />
              </div>
              {discount > 0 && (
                <div className={`${line} text-accent`}>
                  <span>{t("cartPage.discount")}</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className={line}>
                <span className="text-muted">{t("cartPage.shipping")}</span>
                <span className={shipping === 0 ? "text-accent" : ""}>
                  {shipping === 0 ? t("cartPage.free") : formatPrice(shipping)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-5">
              <span className="font-semibold">{t("cartPage.total")}</span>
              <span className="font-heading text-3xl font-extrabold text-accent">
                <Money value={total} />
              </span>
            </div>

            <Link
              to="/checkout"
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-accent py-4 font-semibold text-bg transition-transform hover:scale-[1.02]"
            >
              {t("cart.checkout")}
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="text-center text-xs text-muted">
              {t("cartPage.codes")}
            </p>
          </motion.aside>
        </div>
      )}
    </main>
  );
}