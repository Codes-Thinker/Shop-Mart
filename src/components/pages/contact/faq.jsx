import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiPlus } from "react-icons/fi";

const ease = [0.22, 1, 0.36, 1];

const DEFAULTS = {
  q1: ["Where is my order?", "Open your confirmation email and use the tracking link. Orders usually arrive in 3 to 5 working days."],
  q2: ["How do returns work?", "You have 30 days to return unused items. Send us your order number and we will email a prepaid label."],
  q3: ["Can I change my address after ordering?", "Yes, until the parcel is handed to the courier. Contact us as soon as you can."],
  q4: ["Which payment methods do you accept?", "All major cards and express checkout. Your card details are never stored."],
};

export default function Faq() {
  const { t } = useTranslation();
  const [open, setOpen] = useState("q1");

  return (
    <section className="py-12 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 sm:gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease }}
          className="lg:col-span-4"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            {t("contactPage.faq.eyebrow", { defaultValue: "Quick answers" })}
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("contactPage.faq.title", { defaultValue: "Maybe we already answered it" })}
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            {t("contactPage.faq.text", {
              defaultValue: "The four questions we get the most.",
            })}
          </p>
          <a
            href="#message"
            className="mt-6 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("contactPage.faq.stuck", { defaultValue: "Still stuck? Write to us" })}
          </a>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ delay: 0.1, duration: 0.7, ease }}
          className="border-t border-border lg:col-span-8"
        >
          {Object.keys(DEFAULTS).map((key) => {
            const isOpen = open === key;
            return (
              <li key={key} className="border-b border-border">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? "" : key)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span
                    className={`font-heading text-lg font-bold transition-colors group-hover:text-primary ${
                      isOpen ? "text-primary" : ""
                    }`}
                  >
                    {t(`contactPage.faq.${key}`, { defaultValue: DEFAULTS[key][0] })}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? "border-primary text-primary"
                        : "border-border text-muted group-hover:border-primary"
                    }`}
                  >
                    <FiPlus size={16} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 leading-relaxed text-muted">
                        {t(`contactPage.faq.a${key.slice(1)}`, {
                          defaultValue: DEFAULTS[key][1],
                        })}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}