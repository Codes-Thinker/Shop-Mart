import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight, FiClock, FiMapPin } from "react-icons/fi";

const ease = [0.22, 1, 0.36, 1];
const ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_INDEX = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const HOURS = {
  mon: "09:00 – 18:00",
  tue: "09:00 – 18:00",
  wed: "09:00 – 18:00",
  thu: "09:00 – 18:00",
  fri: "09:00 – 18:00",
  sat: "10:00 – 16:00",
  sun: null,
};
const NAMES = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export default function MapSection() {
  const { t } = useTranslation();
  const today = DAY_INDEX[new Date().getDay()];

  return (
    <section className="border-y border-border bg-surface/40 py-12 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            {t("contactPage.map.eyebrow", { defaultValue: "Visit us" })}
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("contactPage.map.title", { defaultValue: "Our studio and opening hours" })}
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            {t("contactPage.map.text", {
              defaultValue:
                "Drop by to pick up an order, try a product or just say hello. Coffee is on us.",
            })}
          </p>
        </motion.div>

        <div className="mt-8 sm:mt-12 grid gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease }}
            className="group relative overflow-hidden rounded-3xl border border-border lg:col-span-8"
          >
            <iframe
              title={t("contactPage.map.mapTitle", { defaultValue: "Map of our studio" })}
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-0.1419%2C51.5014%2C-0.1119%2C51.5164&layer=mapnik&marker=51.5074%2C-0.1278"
              className="h-96 w-full border-0 opacity-90 transition-opacity duration-500 [filter:invert(92%)_hue-rotate(180deg)_saturate(0.7)_contrast(0.95)] group-hover:opacity-100 sm:h-[30rem]"
            />
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-primary/20" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.1, duration: 0.8, ease }}
            className="lg:col-span-4"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-primary">
                <FiMapPin size={18} />
              </span>
              <div>
                <p className="font-semibold">221 Market Street</p>
                <p className="text-sm text-muted">London, EC2A 4NE</p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=221+Market+Street+London"
                  target="_blank"
                  rel="noreferrer"
                  className="group/link mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                >
                  {t("contactPage.map.directions", { defaultValue: "Get directions" })}
                  <FiArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                  />
                </a>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-3 text-sm font-semibold">
              <FiClock className="text-primary" />
              {t("contactPage.map.hours", { defaultValue: "Opening hours" })}
            </div>

            <ul className="mt-4 border-t border-border">
              {ORDER.map((day) => {
                const isToday = day === today;
                return (
                  <li
                    key={day}
                    className={`flex items-center justify-between border-b border-border py-3 text-sm transition-colors ${
                      isToday ? "text-text" : "text-muted"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isToday
                            ? "bg-primary shadow-[0_0_8px_var(--color-primary)]"
                            : "bg-transparent"
                        }`}
                      />
                      {t(`contactPage.map.days.${day}`, { defaultValue: NAMES[day] })}
                    </span>
                    <span className={isToday ? "font-semibold text-primary" : ""}>
                      {HOURS[day] ||
                        t("contactPage.map.closed", { defaultValue: "Closed" })}
                    </span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}