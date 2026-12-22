import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useTranslation } from "react-i18next";
import CountUp from "../../common/countup";

const plus = (v) => `${Math.round(v).toLocaleString()}+`;
const plain = (v) => `${Math.round(v)}`;

const items = [
  { key: "customers", value: 50000, format: plus },
  { key: "products", value: 1200, format: plus },
  { key: "countries", value: 24, format: plain },
  { key: "years", value: 7, format: plain },
];

export default function Stats() {
  const { t } = useTranslation();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <section ref={ref} className="relative mx-auto max-w-7xl px-4 pb-10 sm:pb-20 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map(({ key, value, format }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-6 text-center transition-colors hover:border-accent/50"
          >
            <span
              aria-hidden
              className="absolute -top-8 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-primary/20 blur-2xl transition-colors group-hover:bg-accent/20"
            />
            <p className="relative font-heading text-4xl font-extrabold text-accent sm:text-5xl">
              <CountUp value={inView ? value : 0} format={format} />
            </p>
            <p className="relative mt-2 text-sm text-muted">
              {t(`aboutPage.stats.${key}`)}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}