import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiPlus } from "react-icons/fi";
import SectionTitle from "../../common/sectiontitle";

const IDS = ["q1", "q2", "q3", "q4", "q5"];

export default function Faq() {
  const { t } = useTranslation();
  const [open, setOpen] = useState("q1");

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionTitle
            align="left"
            className="mb-0"
            eyebrow={t("aboutPage.faq.eyebrow")}
            title={t("aboutPage.faq.title")}
            text={t("aboutPage.faq.text")}
          />
        </div>

        <div className="space-y-3">
          {IDS.map((id, i) => {
            const isOpen = open === id;
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                className={`overflow-hidden rounded-2xl border bg-surface transition-colors ${
                  isOpen ? "border-accent/50" : "border-border"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-start font-semibold"
                >
                  {t(`aboutPage.faq.${id}.q`)}
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isOpen ? "bg-accent text-bg" : "bg-surface-2 text-muted"
                    }`}
                  >
                    <FiPlus />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted">
                        {t(`aboutPage.faq.${id}.a`)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}