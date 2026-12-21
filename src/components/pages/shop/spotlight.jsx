import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight } from "react-icons/fi";
import { formatPrice } from "../../../utils/helpers";

export default function Spotlight({ items }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides =
    items.length >= 3
      ? items.map((product) => ({ product, image: product.image }))
      : items.flatMap((product) => [
          { product, image: product.image },
          ...(product.hoverImage
            ? [{ product, image: product.hoverImage }]
            : []),
        ]);

  if (slides.length === 0) return null;

  const current = index % slides.length;
  const { product, image } = slides[current];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative h-[120px] w-full max-w-[440px] overflow-hidden rounded-3xl border border-border bg-surface/90 transition duration-300 hover:-translate-y-1 hover:border-primary"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${product.id}-${current}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          <Link
            to={`/product/${product.id}`}
            className="group flex h-full items-center gap-4 p-3"
          >
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface-2">
              <img loading="lazy" decoding="async"
                src={image}
                alt=""
                onError={(e) => (e.target.style.display = "none")}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
                {t("shop.hero.spotlight", { defaultValue: "Top pick" })}
              </p>
              <p className="truncate font-heading text-base font-bold">
                {product.name}
              </p>
              <p className="text-sm text-muted">
                {product.brand} · {formatPrice(product.price)}
              </p>
            </div>
            <FiArrowUpRight className="mr-2 shrink-0 text-xl text-muted transition group-hover:text-accent" />
          </Link>
        </motion.div>
      </AnimatePresence>

      <motion.span
        key={`${index}-${paused}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: paused ? 0 : 1 }}
        transition={{ duration: paused ? 0 : 4, ease: "linear" }}
        onAnimationComplete={() => !paused && setIndex((i) => i + 1)}
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
      />
    </div>
  );
}