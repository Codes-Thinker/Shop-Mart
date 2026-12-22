import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useCompare } from "../../hooks/usecompare";
import { products } from "../../data/products";
import { getSpecs } from "../../data/specs";
import { formatPrice } from "../../utils/helpers";

export default function Compare() {
  const { t } = useTranslation();
  const { ids, remove } = useCompare();
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const keys = [...new Set(items.flatMap((p) => getSpecs(p).map(([k]) => k)))];
  const rows = [
    ["price", (p) => formatPrice(p.price)],
    ["rating", (p) => `${p.rating} / 5`],
    ["brand", (p) => p.brand],
    ...keys.map((k) => [k, (p) => getSpecs(p).find(([key]) => key === k)?.[1] || "-"]),
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6">
      <h1 className="mb-8 text-3xl font-extrabold sm:text-5xl">
        {t("product.compare.title", { defaultValue: "Compare" })}
      </h1>
      {items.length === 0 ? (
        <Link to="/shop" className="rounded-full bg-accent px-6 py-3 font-semibold text-bg">
          {t("product.compare.empty", { defaultValue: "Pick products in the shop" })}
        </Link>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-x-auto rounded-3xl border border-border bg-surface/60"
        >
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr>
                <th />
                {items.map((p) => (
                  <th key={p.id} className="p-4 align-top">
                    <Link to={`/product/${p.id}`} className="group block">
                      <img src={p.image} alt={p.name} className="mb-3 h-32 w-32 rounded-2xl object-cover transition group-hover:scale-105" />
                      <span className="group-hover:text-accent">{p.name}</span>
                    </Link>
                    <button type="button" onClick={() => remove(p.id)} className="mt-2 text-xs text-muted hover:text-accent">
                      {t("product.compare.remove", { defaultValue: "Remove" })}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([key, value]) => (
                <tr key={key} className="border-t border-border transition-colors hover:bg-accent/5">
                  <td className="p-4 font-semibold capitalize text-muted">{key}</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-4">{value(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </section>
  );
}