import { useEffect } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { useCart } from "../../context/cartcontext";
import { formatPrice } from "../../utils/helpers";

export default function CartDrawer() {
  const { t } = useTranslation();
  const { items, isOpen, closeCart, updateQty, removeFromCart, subtotal } =
    useCart();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed right-0 top-0 z-[90] flex h-full w-full max-w-md flex-col border-l border-border bg-surface"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5 [@media(max-height:500px)]:py-2">
              <h2 className="font-heading text-xl font-bold">
                {t("cart.title")}
              </h2>
              <button
                onClick={closeCart}
                aria-label={t("search.close")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent"
              >
                <FiX size={18} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-2 text-muted">
                  <FiShoppingBag size={32} />
                </div>
                <h3 className="font-heading text-lg font-bold">
                  {t("cart.empty")}
                </h3>
                <p className="text-sm text-muted">{t("cart.emptyText")}</p>
                <Link
                  to="/shop"
                  onClick={closeCart}
                  className="mt-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition hover:brightness-110"
                >
                  {t("cart.continue")}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto px-6 py-6 [@media(max-height:500px)]:py-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        className="flex gap-4 rounded-2xl border border-border bg-bg/40 p-3"
                      >
                        <div className="h-20 w-20 shrink-0 sm:h-24 sm:w-24 overflow-hidden rounded-xl bg-surface-2">
                          <img loading="lazy" decoding="async"
                            src={item.image}
                            alt={item.name}
                            onError={(e) => (e.target.style.display = "none")}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.id}`}
                              onClick={closeCart}
                              className="line-clamp-2 text-sm font-semibold leading-snug hover:text-accent"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              aria-label={t("cart.remove")}
                              className="shrink-0 text-muted transition-colors hover:text-red-400"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            <div className="flex items-center gap-1 rounded-full border border-border">
                              <button
                                onClick={() => updateQty(item.id, item.qty - 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:text-accent"
                              >
                                <FiMinus size={14} />
                              </button>
                              <span className="w-6 text-center text-sm font-semibold">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => updateQty(item.id, item.qty + 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:text-accent"
                              >
                                <FiPlus size={14} />
                              </button>
                            </div>
                            <span className="font-semibold text-accent">
                              {formatPrice(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="space-y-4 border-t border-border px-6 py-6 [@media(max-height:500px)]:space-y-2 [@media(max-height:500px)]:py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">{t("cart.subtotal")}</span>
                    <span className="font-heading text-2xl font-bold">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <p className="text-xs text-muted [@media(max-height:500px)]:hidden">{t("cart.shippingNote")}</p>
                  <Link
                    to="/checkout"
                    onClick={closeCart}
                    className="block rounded-full bg-accent py-3.5 text-center font-semibold text-bg transition hover:brightness-110"
                  >
                    {t("cart.checkout")}
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}