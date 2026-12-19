import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiCheckCircle, FiHeadphones, FiLock, FiTruck } from "react-icons/fi";
import SectionTitle from "../../common/sectiontitle";

const VALUES = [
  { id: "v1", icon: FiCheckCircle },
  { id: "v2", icon: FiTruck },
  { id: "v3", icon: FiLock },
  { id: "v4", icon: FiHeadphones },
];

function Card({ icon: Icon, title, text, index }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      onMouseMove={onMove}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-7 transition-colors hover:border-primary/60"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(300px circle at var(--x, 50%) var(--y, 50%), color-mix(in srgb, var(--color-primary) 28%, transparent), transparent 70%)",
        }}
      />
      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <Icon size={22} />
      </span>
      <h3 className="relative mt-6 font-heading text-xl font-bold">{title}</h3>
      <p className="relative mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </motion.div>
  );
}

export default function Values() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow={t("aboutPage.values.eyebrow")}
        title={t("aboutPage.values.title")}
        text={t("aboutPage.values.text")}
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ id, icon }, i) => (
          <Card
            key={id}
            icon={icon}
            index={i}
            title={t(`aboutPage.values.${id}.title`)}
            text={t(`aboutPage.values.${id}.text`)}
          />
        ))}
      </div>
    </section>
  );
}