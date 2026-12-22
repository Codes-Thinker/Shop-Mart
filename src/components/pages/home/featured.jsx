import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight, FiHeart, FiShoppingCart, FiStar } from "react-icons/fi";
import { products } from "../../../data/products";
import { useCart } from "../../../context/cartcontext";
import { useWishlist } from "../../../context/wishlistcontext";

const ease = [0.22, 1, 0.36, 1];
const tabs = ["all", "smartphones", "laptops", "audio", "gaming"];

function Stars({ value }) {
  return (
    <div className="flex items-center gap-0.5 text-accent">
      {[1, 2, 3, 4, 5].map((n) => (
        <FiStar
          key={n}
          className={`h-3.5 w-3.5 ${n <= Math.round(value) ? "fill-current" : "opacity-30"}`}
        />
      ))}
    </div>
  );
}

function ProductCard({ product, index }) {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const { toggleWishlist, isWished } = useWishlist();
  const ref = useRef(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), {
    stiffness: 150,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), {
    stiffness: 150,
    damping: 18,
  });

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
  };

  const money = (v) =>
    new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(v);

  const price = product.price;
  const old = product.oldPrice || 0;
  const discount = old > price ? Math.round((1 - price / old) * 100) : 0;
  const liked = isWished(product.id);
  const to = `/product/${product.id}`;
  const hasHover = !!product.hoverImage;

  let badge = null;
  if (discount) badge = `-${discount}%`;
  else if (product.badge)
    badge = t(`home.featured.badges.${product.badge.toLowerCase()}`, {
      defaultValue: product.badge,
    });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: (index % 4) * 0.08, duration: 0.6, ease }}
      className="w-64 shrink-0 snap-start sm:w-auto"
      style={{ perspective: 900 }}
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={{ y: -8 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="group relative overflow-hidden rounded-3xl border border-border bg-surface/90 transition-colors duration-300 hover:border-accent/60"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-linear-to-br from-primary/25 via-surface-2 to-glow/10">
          <Link
            to={to}
            data-cursor-text={t("home.featured.view", { defaultValue: "View" })}
            className="absolute inset-0 z-10 block"
          >
            <img decoding="async"
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={(e) => (e.target.style.display = "none")}
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                hasHover
                  ? "group-hover:scale-105 group-hover:opacity-0"
                  : "group-hover:scale-110"
              }`}
            />
            {hasHover && (
              <img decoding="async"
                src={product.hoverImage}
                alt=""
                loading="lazy"
                onError={(e) => (e.target.style.display = "none")}
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100"
              />
            )}
            <div className="absolute inset-0 bg-linear-to-t from-bg/80 via-transparent to-bg/20" />
          </Link>

          {badge && (
            <span className="absolute left-4 top-4 z-20 rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg">
              {badge}
            </span>
          )}

          <button
            type="button"
            aria-label={t("home.featured.wishlist", { defaultValue: "Wishlist" })}
            onClick={() => toggleWishlist(product)}
            className={`absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/60 transition hover:scale-110 hover:border-accent ${
              liked ? "text-accent" : "text-text"
            }`}
          >
            <FiHeart className={liked ? "fill-current" : ""} />
          </button>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="absolute inset-x-4 bottom-4 z-20 inline-flex translate-y-0 items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-bg opacity-100 transition duration-300 hover:brightness-110 lg:translate-y-[130%] lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
          >
            <FiShoppingCart />
            {t("home.featured.addToCart", { defaultValue: "Add to cart" })}
          </button>
        </div>

        <div className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <Stars value={product.rating} />
            <span className="text-xs text-muted">
              {product.rating.toFixed(1)} ({product.reviews.toLocaleString()})
            </span>
          </div>
          <Link
            to={to}
            className="line-clamp-1 font-heading text-lg font-bold transition-colors hover:text-accent"
          >
            {product.name}
          </Link>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-heading text-xl font-bold text-accent">
              {money(price)}
            </span>
            {old > price && (
              <span className="text-sm text-muted line-through">{money(old)}</span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Featured() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("all");

  const list = useMemo(
    () =>
      products
        .filter((p) => tab === "all" || p.category === tab)
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .slice(0, 8),
    [tab]
  );

  return (
    <section
      id="featured"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:py-20 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease }}
        className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">
            {t("home.featured.eyebrow", { defaultValue: "Handpicked for you" })}
          </p>
          <h2 className="font-heading text-3xl font-bold sm:text-4xl">
            {t("home.featured.title", { defaultValue: "Featured products" })}
          </h2>
        </div>

        <Link
          to="/shop"
          className="group inline-flex items-center gap-2 font-semibold transition-colors hover:text-accent"
        >
          {t("home.featured.viewAll", { defaultValue: "View all" })}
          <FiArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1, ease }}
        className="mb-10 flex gap-2 overflow-x-auto pb-2"
      >
        {tabs.map((id) => (
          <button
            key={id}
            type="button"
            data-cursor="off"
            onClick={() => setTab(id)}
            className={`relative shrink-0 rounded-full border border-border px-5 py-2 text-sm font-semibold transition-colors ${
              tab === id ? "text-bg" : "text-muted hover:border-accent hover:text-text"
            }`}
          >
            {tab === id && (
              <motion.span
                layoutId="featured-tab"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-full bg-accent"
              />
            )}
            <span className="relative z-10">
              {id === "all"
                ? t("home.featured.all", { defaultValue: "All" })
                : t(`categories.${id}`, { defaultValue: id })}
            </span>
          </button>
        ))}
      </motion.div>

      <div
        key={tab}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 lg:gap-6"
      >
        {list.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </section>
  );
}