import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { products } from "../../../data/products";
import { formatPrice } from "../../../utils/helpers";

export default function SeeAlso({ current }) {
  const { t } = useTranslation();

  const list = useMemo(() => {
    const same = products.filter(
      (p) => p.category === current.category && p.id !== current.id
    );
    const rest = products
      .filter((p) => p.category !== current.category)
      .sort((a, b) => b.rating - a.rating);
    return [...same, ...rest].slice(0, 3);
  }, [current]);

  return (
    <div className="rounded-3xl border border-border bg-surface/60 p-6 backdrop-blur-md">
      <h2 className="font-heading text-2xl font-bold">
        {t("product.seeAlso", { defaultValue: "See also" })}
      </h2>

      <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
        {list.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
          >
            <Link
              to={`/product/${p.id}`}
              data-cursor-text={t("home.featured.view", { defaultValue: "View" })}
              className="group block"
            >
              <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-surface-2 transition duration-300 group-hover:-translate-y-1 group-hover:border-accent">
                <img decoding="async"
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  onError={(e) => (e.target.style.display = "none")}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <p className="mt-3 line-clamp-1 text-sm font-semibold transition-colors group-hover:text-accent">
                {p.name}
              </p>
              <p className="text-sm text-accent">{formatPrice(p.price)}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}