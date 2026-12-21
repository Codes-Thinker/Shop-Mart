import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function Gallery({ product }) {
  const { t } = useTranslation();
  const images = [product.image, product.hoverImage].filter(Boolean);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const go = (step) =>
    setActive((i) => (i + step + images.length) % images.length);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
    setZoom(true);
  };

  return (
    <div>
      <div
        onPointerMove={handleMove}
        onPointerLeave={() => setZoom(false)}
        className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-linear-to-br from-primary/25 via-surface-2 to-glow/10"
      >
        <AnimatePresence>
          <motion.img
            key={active}
            src={images[active]}
            alt={product.name}
            onError={(e) => (e.target.style.display = "none")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ transformOrigin: origin }}
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
              zoom ? "scale-125" : "scale-100"
            }`}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-bg/50 via-transparent to-transparent" />
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-3xl border border-border bg-surface/60 p-3 backdrop-blur-md">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t("home.reviews.prev", { defaultValue: "Previous" })}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-accent transition hover:bg-accent hover:text-bg"
        >
          <FiChevronLeft />
        </button>

        <div className="flex flex-1 justify-center gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={`h-20 w-20 overflow-hidden rounded-2xl border-2 transition ${
                active === i
                  ? "border-accent"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img decoding="async"
                src={src}
                alt=""
                loading="lazy"
                onError={(e) => (e.target.style.display = "none")}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t("home.reviews.next", { defaultValue: "Next" })}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-accent transition hover:bg-accent hover:text-bg"
        >
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
}