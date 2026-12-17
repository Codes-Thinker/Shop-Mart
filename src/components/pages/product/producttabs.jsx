import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiAward,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiRefreshCw,
  FiShield,
  FiStar,
  FiTruck,
} from "react-icons/fi";
import { getSpecs } from "../../../data/specs";

const tabs = [
  ["about", "About"],
  ["specs", "Specs"],
  ["reviews", "Reviews"],
  ["guarantee", "Guarantee"],
  ["delivery", "Delivery"],
];

const scroller =
  "max-h-[360px] min-h-[260px] overflow-y-auto pr-4 [scrollbar-width:thin] [scrollbar-color:var(--color-accent)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-accent [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-surface-2";

const guarantee = [
  [FiShield, "warranty", "2-year warranty", "Every product is covered by a full 2-year manufacturer warranty."],
  [FiAward, "genuine", "100% genuine", "Original products from authorized brands, with proof of purchase."],
  [FiRefreshCw, "returns", "30-day returns", "Changed your mind? Send it back within 30 days, no questions asked."],
];

const delivery = [
  [FiTruck, "free", "Free delivery", "Free on orders over $50, straight to your door."],
  [FiClock, "fast", "Arrives in 2 days", "Orders placed before 4 PM ship the same day."],
  [FiMapPin, "tracking", "Live tracking", "Follow your package from our warehouse to your doorstep."],
];

const reviewers = [
  ["a", 5, "Sarah M.", "Exactly as described and it arrived in two days. Great value for the price."],
  ["b", 5, "Daniel K.", "Build quality is excellent. I have used it every day since and love it."],
  ["c", 4, "Amira L.", "Very good overall. Setup was easy and support answered fast."],
];

export function Stars({ value }) {
  return (
    <div className="flex items-center gap-0.5 text-accent">
      {[1, 2, 3, 4, 5].map((n) => (
        <FiStar
          key={n}
          className={`h-4 w-4 ${n <= Math.round(value) ? "fill-current" : "opacity-30"}`}
        />
      ))}
    </div>
  );
}

function About({ product }) {
  const { t } = useTranslation();
  const rows = [
    [t("product.about.brand", { defaultValue: "Brand" }), product.brand],
    [
      t("product.about.category", { defaultValue: "Category" }),
      t(`categories.${product.category}`, { defaultValue: product.category }),
    ],
    [
      t("product.about.availability", { defaultValue: "Availability" }),
      product.inStock
        ? t("product.inStock", { defaultValue: "In stock" })
        : t("shop.card.soldOut", { defaultValue: "Sold out" }),
    ],
  ];

  return (
    <div className="space-y-6">
      <p className="leading-relaxed text-muted">{product.description}</p>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {rows.map(([label, value], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="rounded-2xl border border-border bg-surface/60 p-4"
          >
            <dt className="text-xs uppercase tracking-widest text-muted">{label}</dt>
            <dd className="mt-1 font-semibold">{value}</dd>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}

function Specs({ product }) {
  const { t } = useTranslation();
  const list = getSpecs(product);

  if (!list.length) {
    return (
      <p className="text-muted">
        {t("product.noSpecs", { defaultValue: "Specs for this product are coming soon." })}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map(([key, value], i) => (
        <motion.li
          key={key}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05, duration: 0.4 }}
          className="flex gap-3 leading-relaxed"
        >
          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
          <span>
            <span className="font-semibold">
              {t(`product.spec.${key}`, {
                defaultValue: key.charAt(0).toUpperCase() + key.slice(1),
              })}
              :
            </span>{" "}
            <span className="text-muted">{value}</span>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

function Reviews({ product }) {
  const { t } = useTranslation();
  const r = product.rating;
  const s5 = Math.min(90, Math.round((r - 3) * 45 + 15));
  const s4 = Math.round((100 - s5) * 0.55);
  const s3 = Math.round((100 - s5 - s4) * 0.5);
  const s2 = Math.round((100 - s5 - s4 - s3) * 0.5);
  const s1 = 100 - s5 - s4 - s3 - s2;
  const dist = [s5, s4, s3, s2, s1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="shrink-0 text-center">
          <p className="font-heading text-5xl font-extrabold text-accent">{r.toFixed(1)}</p>
          <div className="mt-2 flex justify-center">
            <Stars value={r} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {t("product.reviews.based", {
              n: product.reviews.toLocaleString(),
              defaultValue: "Based on {{n}} reviews",
            })}
          </p>
        </div>

        <div className="flex-1 space-y-2">
          {dist.map((pct, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className="w-3 text-muted">{5 - i}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
              <span className="w-9 text-right text-muted">{pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {reviewers.map(([id, stars, name, text], i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
            className="rounded-2xl border border-border bg-surface/60 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {t(`product.reviews.items.${id}.name`, { defaultValue: name })}
                </p>
                <p className="text-xs text-accent">
                  {t("product.reviews.verified", { defaultValue: "Verified buyer" })}
                </p>
              </div>
              <Stars value={stars} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t(`product.reviews.items.${id}.text`, { defaultValue: text })}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Info({ group, items }) {
  const { t } = useTranslation();

  return (
    <ul className="space-y-4">
      {items.map(([Icon, key, title, text], i) => (
        <motion.li
          key={key}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className="flex gap-4 rounded-2xl border border-border bg-surface/60 p-4"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xl text-accent">
            <Icon />
          </span>
          <div>
            <p className="font-semibold">
              {t(`product.${group}.${key}.title`, { defaultValue: title })}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {t(`product.${group}.${key}.text`, { defaultValue: text })}
            </p>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

export default function ProductTabs({ product, tab, setTab }) {
  const { t } = useTranslation();

  return (
    <div>
      <div className="flex overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`relative shrink-0 px-5 py-4 text-sm font-semibold transition-colors sm:text-base ${
              tab === id ? "text-accent" : "text-muted hover:text-text"
            }`}
          >
            {t(`product.tabs.${id}`, { defaultValue: label })}
            {tab === id && (
              <motion.span
                layoutId="product-tab"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent"
              />
            )}
          </button>
        ))}
      </div>

      <div className="pt-6">
        <div className={scroller}>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {tab === "about" && <About product={product} />}
              {tab === "specs" && <Specs product={product} />}
              {tab === "reviews" && <Reviews product={product} />}
              {tab === "guarantee" && <Info group="guarantee" items={guarantee} />}
              {tab === "delivery" && <Info group="delivery" items={delivery} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}