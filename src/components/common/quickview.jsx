import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { FiX } from "react-icons/fi";
import { useCart } from "../../context/cartcontext";
import { formatPrice } from "../../utils/helpers";

export default function QuickView({ product, onClose }) {
  const { t } = useTranslation();
  const { addToCart } = useCart();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div onClick={onClose} className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-3xl gap-6 rounded-3xl border border-border bg-surface p-5 sm:grid-cols-2"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full bg-bg p-2 transition hover:bg-accent hover:text-bg">
          <FiX />
        </button>
        <img src={product.image} alt={product.name} className="aspect-square w-full rounded-2xl object-cover" />
        <div className="flex flex-col justify-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">{product.brand}</p>
          <h2 className="font-heading text-2xl font-extrabold">{product.name}</h2>
          <p className="text-sm leading-relaxed text-muted">{product.description}</p>
          <p className="text-3xl font-extrabold text-accent">{formatPrice(product.price)}</p>
          <button type="button" disabled={!product.inStock} onClick={() => addToCart(product)} className="rounded-full bg-accent px-6 py-3 font-semibold text-bg transition hover:brightness-110 disabled:opacity-40">
            {t("shop.card.add", { defaultValue: "Add to cart" })}
          </button>
          <Link to={`/product/${product.id}`} onClick={onClose} className="text-center text-sm font-semibold hover:text-accent">
            {t("shop.card.details", { defaultValue: "View full details" })}
          </Link>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}