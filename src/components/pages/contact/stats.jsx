import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import CountUp from "./countup";

const ease = [0.22, 1, 0.36, 1];

export default function Stats() {
  const { t } = useTranslation();

  const stats = [
    {
      to: 2,
      decimals: 0,
      suffix: "h",
      bar: 88,
      label: t("contactPage.stats.reply", { defaultValue: "Average first reply" }),
    },
    {
      to: 98.6,
      decimals: 1,
      suffix: "%",
      bar: 98.6,
      label: t("contactPage.stats.satisfaction", {
        defaultValue: "Customers happy with the answer",
      }),
    },
    {
      to: 94,
      decimals: 0,
      suffix: "%",
      bar: 94,
      label: t("contactPage.stats.first", {
        defaultValue: "Solved on the first contact",
      }),
    },
  ];

  return (
    <section className="border-y border-border bg-surface/40 py-8 sm:py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        {stats.map(({ to, decimals, suffix, bar, label }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ delay: i * 0.1, duration: 0.6, ease }}
          >
            <p className="font-heading text-5xl font-extrabold tracking-tight">
              <CountUp to={to} decimals={decimals} suffix={suffix} />
            </p>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-border">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: bar / 100 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1, duration: 1.4, ease }}
                style={{ transformOrigin: "left" }}
                className="h-full rounded-full bg-linear-to-r from-primary to-glow"
              />
            </div>
            <p className="mt-3 text-sm text-muted">{label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}