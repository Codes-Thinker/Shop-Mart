import { forwardRef, useRef, useState } from "react";
import { Link } from "react-router";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiEye, FiHeart, FiShoppingCart, FiStar } from "react-icons/fi";
import { useCart } from "../../context/cartcontext";
import { useWishlist } from "../../context/wishlistcontext";
import { discountPercent, formatPrice } from "../../utils/helpers";
import QuickView from "./quickview";

const ease = [0.22, 1, 0.36, 1];

const ProductCard = forwardRef(function ProductCard(
  { product, view = "grid", index = 0 },
  outerRef
) {
  const { t } = useTranslation();
  const { addToCart } = useCart();
  const { isWished, toggleWishlist } = useWishlist();
  const [broken, setBroken] = useState({ main: false, hover: false });

  const [quick, setQuick] = useState(false);
  const ref = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const rotateX = useSpring(rx, { stiffness: 200, damping: 20 });
  const rotateY = useSpring(ry, { stiffness: 200, damping: 20 });
  const glare = useMotionTemplate`radial-gradient(240px circle at ${gx}% ${gy}%, rgba(255,255,255,0.12), transparent 60%)`;

  const list = view === "list";
  const to = `/product/${product.id}`;
  const off = discountPercent(product.price, product.oldPrice);
  const wished = isWished(product.id);
  const delay = Math.min(index, 8) * 0.04;

  const handleMove = (e) => {
    if (list || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 10);
    rx.set((0.5 - y) * 10);
    gx.set(x * 100);
    gy.set(y * 100);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
    gx.set(50);
    gy.set(50);
  };

  return (
    <motion.article
      ref={outerRef}
      layout
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{
        layout: { type: "spring", stiffness: 280, damping: 30 },
        opacity: { duration: 0.35, delay },
        scale: { duration: 0.35, delay, ease },
        y: { duration: 0.5, delay, ease },
      }}
      style={{ perspective: 1000 }}
      className="group relative"
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={
          list
            ? undefined
            : { rotateX, rotateY }
        }
        className={`relative flex h-full rounded-3xl border border-border bg-surface/90 p-3 transition-colors duration-300 hover:border-primary/60 ${
          list ? "flex-row gap-5" : "flex-col"
        }`}
      >
        {!list && (
          <motion.div
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 z-30 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        <div
          className={`relative shrink-0 overflow-hidden rounded-2xl bg-surface-2 ${
            list ? "aspect-[4/3] w-44 sm:w-64" : "aspect-[4/5]"
          }`}
        >
          {!broken.main ? (
            <img decoding="async"
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setBroken((b) => ({ ...b, main: true }))}
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                product.hoverImage && !broken.hover
                  ? "group-hover:opacity-0"
                  : "group-hover:scale-110"
              }`}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-primary/30 via-surface to-glow/20">
              <span
                className="px-3 text-center font-heading text-3xl font-extrabold uppercase text-transparent"
                style={{ WebkitTextStroke: "1px var(--color-muted)" }}
              >
                {product.brand}
              </span>
            </div>
          )}

          {product.hoverImage && !broken.hover && !broken.main && (
            <img decoding="async"
              src={product.hoverImage}
              alt=""
              loading="lazy"
              onError={() => setBroken((b) => ({ ...b, hover: true }))}
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100"
            />
          )}

          <Link
            to={to}
            aria-label={product.name}
            data-cursor-text={t("shop.card.view", { defaultValue: "View" })}
            className="absolute inset-0 z-10"
          />

          <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
            {off > 0 && (
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                -{off}%
              </span>
            )}
            {product.isNew && (
              <span className="rounded-full border border-white/30 bg-bg/60 px-3 py-1 text-xs font-semibold">
                {t("shop.card.new", { defaultValue: "New" })}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setQuick(true)}
            aria-label={t("shop.card.quick", { defaultValue: "Quick view" })}
            className="absolute right-3 top-16 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/60 transition hover:scale-110 hover:border-primary"
          >
            <FiEye />
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={t("nav.wishlist", { defaultValue: "Wishlist" })}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/60 transition hover:scale-110 hover:border-primary"
          >
            <motion.span
              key={String(wished)}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 14 }}
              className={wished ? "text-primary" : "text-text"}
            >
              <FiHeart className={wished ? "fill-current" : ""} />
            </motion.span>
          </button>

          {!product.inStock && (
            <div className="pointer-events-none absolute inset-0 z-[15] grid place-items-center bg-bg/60 backdrop-blur-[2px]">
              <span className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-bold uppercase tracking-widest">
                {t("shop.card.soldOut", { defaultValue: "Sold out" })}
              </span>
            </div>
          )}
        </div>

        <div
          className={`flex flex-1 flex-col ${
            list ? "py-2 pr-2" : "px-2 pb-2 pt-4"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            {product.brand} ·{" "}
            {t(`categories.${product.category}`, {
              defaultValue: product.category,
            })}
          </p>

          <Link
            to={to}
            className="mt-1.5 line-clamp-2 font-heading text-base font-bold leading-snug transition-colors hover:text-accent sm:text-lg"
          >
            {product.name}
          </Link>

          {list && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
              {product.description}
            </p>
          )}

          <div className="mt-2 flex items-center gap-1.5 text-sm">
            <FiStar className="fill-current text-accent" />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <span className="text-muted">
              ({product.reviews.toLocaleString()})
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div>
              <p className="font-heading text-xl font-extrabold">
                {formatPrice(product.price)}
              </p>
              {off > 0 && (
                <p className="text-sm text-muted line-through">
                  {formatPrice(product.oldPrice)}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product)}
              aria-label={t("shop.card.addAria", {
                name: product.name,
                defaultValue: "Add {{name}} to cart",
              })}
              className={`flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-bg transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                list ? "px-6 py-3" : "h-11 w-11"
              }`}
            >
              <FiShoppingCart />
              {list && (
                <span className="hidden sm:inline">
                  {t("shop.card.add", { defaultValue: "Add to cart" })}
                </span>
              )}
            </button>
          </div>
        </div>
      </motion.div>
      {quick && <QuickView product={product} onClose={() => setQuick(false)} />}
    </motion.article>
  );
});

export default ProductCard;