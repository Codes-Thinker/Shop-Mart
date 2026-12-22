import { useEffect, useMemo } from "react";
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
  FiHeart,
  FiShoppingCart,
  FiX,
} from "react-icons/fi";
import { products } from "../../data/products";
import { useCart } from "../../context/cartcontext";
import { useWishlist } from "../../context/wishlistcontext";
import { formatPrice } from "../../utils/helpers";
import { Stars } from "../pages/product/producttabs";

const ease = [0.22, 1, 0.36, 1];

function Count({ value, money = false }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) =>
    money ? formatPrice(v) : Math.round(v)
  );

  useEffect(() => {
    const controls = animate(mv, value, { duration: 1, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}

function Card({ product, index, onRemove, onAdd }) {
  const { t } = useTranslation();
  const old = product.oldPrice || 0;
  const discount =
    old > product.price ? Math.round((1 - product.price / old) * 100) : 0;
  const categoryName = t(`categories.${product.category}`, {
    defaultValue: product.category,
  });

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.08, ease }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-surface/60 transition-colors hover:border-accent/60"
    >
      <button
        type="button"
        onClick={() => onRemove(product)}
        aria-label={t("cart.remove")}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg/80 text-muted backdrop-blur transition-all hover:rotate-90 hover:border-red-400 hover:text-red-400"
      >
        <FiX />
      </button>

      {discount > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg">
          -{discount}%
        </span>
      )}

      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-surface-2"
      >
        <img loading="lazy" decoding="async"
          src={product.image}
          alt={product.name}
          onError={(e) => (e.target.style.display = "none")}
          className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-110 ${
            product.hoverImage ? "group-hover:opacity-0" : ""
          }`}
        />
        {product.hoverImage && (
          <img loading="lazy" decoding="async"
            src={product.hoverImage}
            alt=""
            onError={(e) => (e.target.style.display = "none")}
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 group-hover:scale-110 group-hover:opacity-100"
          />
        )}
        {!product.inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-bg/70 font-semibold uppercase tracking-widest">
            {t("shop.card.soldOut", { defaultValue: "Sold out" })}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          {product.brand} · {categoryName}
        </p>
        <Link
          to={`/product/${product.id}`}
          className="mt-2 line-clamp-2 font-heading text-lg font-bold transition-colors hover:text-accent"
        >
          {product.name}
        </Link>
        <div className="mt-2">
          <Stars value={product.rating} />
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-heading text-2xl font-bold text-accent">
            {formatPrice(product.price)}
          </span>
          {old > product.price && (
            <span className="text-sm text-muted line-through">
              {formatPrice(old)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => onAdd(product)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 font-semibold text-bg transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
        >
          <FiShoppingCart />
          {t("wishlistPage.moveToCart")}
        </button>
      </div>
    </motion.li>
  );
}

export default function Wishlist({ embedded = false }) {
  const { t } = useTranslation();
  const { ids, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const saved = useMemo(
    () => ids.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [ids]
  );
  const totalValue = useMemo(
    () => saved.reduce((sum, p) => sum + p.price, 0),
    [saved]
  );
  const onSale = useMemo(
    () => saved.filter((p) => p.oldPrice && p.oldPrice > p.price).length,
    [saved]
  );

  const moveToCart = (product) => {
    addToCart(product);
    toggleWishlist(product);
  };

  const stat =
    "rounded-2xl border border-border bg-surface/60 px-5 py-4 transition-colors hover:border-accent/50";

  return (
    <main
      className={
        embedded ? "" : "mx-auto max-w-7xl px-4 pb-12 sm:pb-24 pt-24 sm:pt-28 sm:px-6 lg:px-8"
      }
    >
      {!embedded && (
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
          <span className="text-text">{t("wishlistPage.title")}</span>
        </motion.nav>
      )}

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6, ease }}
        className={`font-heading text-4xl font-extrabold tracking-tight ${
          embedded ? "" : "mt-6 sm:text-5xl"
        }`}
      >
        {t("wishlistPage.title")}
      </motion.h1>

      {saved.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease }}
          className={`flex flex-col items-center rounded-3xl border border-dashed border-border bg-surface/40 px-6 py-10 sm:py-20 text-center ${
            embedded ? "mt-8" : "mt-8 sm:mt-12"
          }`}
        >
          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 text-accent"
          >
            <FiHeart size={40} />
          </motion.div>
          <h2 className="mt-6 font-heading text-2xl font-bold">
            {t("wishlistPage.empty")}
          </h2>
          <p className="mt-2 max-w-md text-muted">
            {t("wishlistPage.emptyText")}
          </p>
          <Link
            to="/shop"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-bg transition-transform hover:scale-105"
          >
            {t("cart.continue")}
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease }}
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className={stat}>
              <p className="text-sm text-muted">{t("wishlistPage.saved")}</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-accent">
                <Count value={saved.length} />
              </p>
            </div>
            <div className={stat}>
              <p className="text-sm text-muted">{t("wishlistPage.value")}</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-accent">
                <Count value={totalValue} money />
              </p>
            </div>
            <div className={stat}>
              <p className="text-sm text-muted">{t("wishlistPage.onSale")}</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-accent">
                <Count value={onSale} />
              </p>
            </div>
          </motion.div>

          <ul
            className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
              embedded
                ? "mt-8 xl:grid-cols-3"
                : "mt-10 lg:grid-cols-3 xl:grid-cols-4"
            }`}
          >
            <AnimatePresence mode="popLayout">
              {saved.map((product, i) => (
                <Card
                  key={product.id}
                  product={product}
                  index={i}
                  onRemove={toggleWishlist}
                  onAdd={moveToCart}
                />
              ))}
            </AnimatePresence>
          </ul>
        </>
      )}
    </main>
  );
}