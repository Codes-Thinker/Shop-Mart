import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiCheckCircle,
  FiChevronRight,
  FiHeart,
  FiMinus,
  FiPlus,
  FiPlusCircle,
  FiShoppingCart,
} from "react-icons/fi";
import { products } from "../../data/products";
import { useCart } from "../../context/cartcontext";
import { useWishlist } from "../../context/wishlistcontext";
import { useCompare } from "../../hooks/usecompare";
import { formatPrice } from "../../utils/helpers";
import MagneticButton from "../common/magneticbutton";
import Gallery from "../pages/product/gallery";
import ProductTabs, { Stars } from "../pages/product/producttabs";
import SeeAlso from "../pages/product/seealso";
import CompareBar from "../pages/product/comparebar";

const ease = [0.22, 1, 0.36, 1];

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease },
});

function Detail({ product }) {
  const { t } = useTranslation();
  const { addToCart } = useCart();
  const { toggleWishlist, isWished } = useWishlist();
  const compare = useCompare();
  const [tab, setTab] = useState("specs");
  const [qty, setQty] = useState(1);
  const tabsRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const liked = isWished(product.id);
  const inCompare = compare.ids.includes(product.id);
  const old = product.oldPrice || 0;
  const discount =
    old > product.price ? Math.round((1 - product.price / old) * 100) : 0;
  const categoryName = t(`categories.${product.category}`, {
    defaultValue: product.category,
  });

  const readReviews = () => {
    setTab("reviews");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const stepper =
    "flex h-12 w-12 items-center justify-center text-lg transition-colors hover:text-accent";

  const { state } = useLocation();
  return (
    <main className="mx-auto max-w-7xl px-4 pb-12 sm:pb-24 pt-24 sm:pt-28 sm:px-6 lg:px-8">
      {state?.from && (
        <Link to={state.from} className="mb-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:brightness-110">
          ← {state.label}
        </Link>
      )}
      <motion.nav
        {...rise(0)}
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-muted"
      >
        <Link to="/" className="inline-block py-2 transition-colors hover:text-text">
          {t("nav.home")}
        </Link>
        <FiChevronRight className="text-xs" />
        <Link to="/shop" className="transition-colors hover:text-text">
          {t("nav.shop")}
        </Link>
        <FiChevronRight className="text-xs" />
        <Link
          to={`/shop?category=${product.category}`}
          className="transition-colors hover:text-text"
        >
          {categoryName}
        </Link>
        <FiChevronRight className="text-xs" />
        <span className="text-text">{product.name}</span>
      </motion.nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <motion.div {...rise(0.1)} className="min-w-0 space-y-6">
          <Gallery key={product.id} product={product} />
          <SeeAlso current={product} />
        </motion.div>

        <div className="min-w-0">
          <motion.p
            {...rise(0.15)}
            className="text-sm font-semibold uppercase tracking-widest text-accent"
          >
            {product.brand}
          </motion.p>

          <motion.h1
            {...rise(0.2)}
            className="mt-2 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl"
          >
            {product.name}
          </motion.h1>

          <motion.p
            {...rise(0.25)}
            className="mt-4 max-w-xl text-lg leading-relaxed text-muted"
          >
            {product.description}
          </motion.p>

          <motion.div
            {...rise(0.3)}
            className="mt-6 flex flex-wrap items-center gap-4"
          >
            <span className="font-heading text-4xl font-bold text-accent">
              {formatPrice(product.price)}
            </span>
            {old > product.price && (
              <span className="text-xl text-muted line-through">
                {formatPrice(old)}
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-bg">
                -{discount}%
              </span>
            )}
          </motion.div>

          <motion.div
            {...rise(0.35)}
            className="mt-4 flex flex-wrap items-center gap-3"
          >
            <Stars value={product.rating} />
            <button
              type="button"
              onClick={readReviews}
              className="tap text-sm underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              {t("product.readReviews", {
                n: product.reviews.toLocaleString(),
                defaultValue: "Read reviews ({{n}})",
              })}
            </button>
            <span
              className={`flex items-center gap-2 text-sm ${
                product.inStock ? "text-accent" : "text-muted"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  product.inStock ? "bg-accent" : "bg-muted"
                }`}
              />
              {product.inStock
                ? t("product.inStock", { defaultValue: "In stock" })
                : t("shop.card.soldOut", { defaultValue: "Sold out" })}
            </span>
          </motion.div>

          <motion.div
            {...rise(0.4)}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <div className="flex items-center rounded-full border border-border bg-surface/60">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="-"
                className={stepper}
              >
                <FiMinus />
              </button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                aria-label="+"
                className={stepper}
              >
                <FiPlus />
              </button>
            </div>

            <MagneticButton>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product, qty)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-8 py-4 font-semibold text-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiShoppingCart />
                {product.inStock
                  ? t("product.addToCart", { defaultValue: "Add to cart" })
                  : t("shop.card.soldOut", { defaultValue: "Sold out" })}
              </button>
            </MagneticButton>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={t("product.wishlist", { defaultValue: "Wishlist" })}
              className={`flex h-14 w-14 items-center justify-center rounded-full border text-xl transition hover:scale-110 hover:border-accent ${
                liked ? "border-accent text-accent" : "border-border"
              }`}
            >
              <FiHeart className={liked ? "fill-current" : ""} />
            </button>
          </motion.div>

          <motion.button
            {...rise(0.45)}
            type="button"
            onClick={() => compare.toggle(product)}
            className={`mt-5 inline-flex items-center gap-3 text-lg transition-colors hover:text-accent ${
              inCompare ? "text-accent" : "text-muted"
            }`}
          >
            {inCompare ? <FiCheckCircle /> : <FiPlusCircle />}
            {inCompare
              ? t("product.inCompare", { defaultValue: "Added to compare" })
              : t("product.addCompare", { defaultValue: "Add to compare" })}
          </motion.button>

          <motion.div
            ref={tabsRef}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease }}
            className="mt-8 sm:mt-12 scroll-mt-28"
          >
            <ProductTabs product={product} tab={tab} setTab={setTab} />
          </motion.div>
        </div>
      </div>

      <CompareBar
        ids={compare.ids}
        onRemove={compare.remove}
        onClear={compare.clear}
      />
    </main>
  );
}

export default function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 pt-24 sm:pt-28 text-center">
        <h1 className="font-heading text-4xl font-extrabold">
          {t("product.notFound.title", { defaultValue: "Product not found" })}
        </h1>
        <p className="mt-4 text-muted">
          {t("product.notFound.text", {
            defaultValue: "This product doesn't exist or is no longer available.",
          })}
        </p>
        <Link
          to="/shop"
          className="mt-8 rounded-full bg-accent px-8 py-4 font-semibold text-bg transition hover:brightness-110"
        >
          {t("product.notFound.back", { defaultValue: "Back to shop" })}
        </Link>
      </main>
    );
  }

  return <Detail key={product.id} product={product} />;
}