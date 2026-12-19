import { Link } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight } from "react-icons/fi";

export default function Cta() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] border border-border bg-linear-to-br from-primary/40 via-surface to-surface p-10 text-center sm:p-16"
      >
        <motion.div
          aria-hidden
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        />
        <motion.div
          aria-hidden
          animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-glow/15 blur-3xl"
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t("aboutPage.cta.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-muted">
            {t("aboutPage.cta.text")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-semibold text-bg transition-transform hover:scale-105"
            >
              {t("aboutPage.cta.shop")}
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-white/15 bg-bg/40 px-8 py-4 font-semibold backdrop-blur transition-colors hover:border-accent hover:text-accent"
            >
              {t("aboutPage.cta.contact")}
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}