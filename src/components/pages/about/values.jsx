import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiCheck,
  FiCheckCircle,
  FiHeadphones,
  FiHome,
  FiLock,
  FiPackage,
  FiTruck,
} from "react-icons/fi";
import SectionTitle from "../../common/sectiontitle";

const ease = [0.22, 1, 0.36, 1];

function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (n) => setValue(Math.round(n)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

function Seal() {
  return (
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
      <motion.span
        aria-hidden
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute -inset-3 rounded-full border border-dashed border-primary/50"
      />
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="52" className="fill-none stroke-border" strokeWidth="6" />
        <motion.circle
          cx="60"
          cy="60"
          r="52"
          className="fill-none stroke-accent"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.8, delay: 0.3, ease: "easeOut" }}
        />
      </svg>
      <motion.span
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 2, type: "spring", stiffness: 300, damping: 14 }}
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-bg shadow-[0_0_20px_var(--color-accent)]"
      >
        <FiCheck size={18} />
      </motion.span>
      <p className="font-heading text-5xl font-extrabold">
        <CountUp to={100} suffix="%" />
      </p>
    </div>
  );
}

function Route() {
  const { t } = useTranslation();

  return (
    <div>
      <div className="relative h-10">
        <div className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-border" />
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 2.2, delay: 0.3, ease: "easeInOut" }}
          className="absolute inset-x-5 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-accent"
        />
        <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted">
          <FiPackage />
        </span>
        <span className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-accent/50 bg-accent/10 text-accent">
          <FiHome />
        </span>
        <motion.span
          animate={{ left: ["12%", "88%"] }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            repeatDelay: 0.8,
            ease: "easeInOut",
          }}
          className="absolute top-1 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-accent text-bg shadow-[0_0_18px_var(--color-accent)]"
        >
          <FiTruck size={15} />
        </motion.span>
      </div>
      <span className="mt-5 inline-flex rounded-full bg-accent/15 px-3 py-1 text-sm font-bold text-accent">
        {t("home.why.deliveryChip", { defaultValue: "2 days" })}
      </span>
    </div>
  );
}

function Vault() {
  const { t } = useTranslation();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-2 p-4">
      <motion.span
        aria-hidden
        animate={{ top: ["-30%", "120%"] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
        className="absolute inset-x-0 h-10 bg-linear-to-b from-transparent via-accent/25 to-transparent"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex">
          {Array.from({ length: 16 }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: 0.3 + i * 0.06, duration: 0.3 }}
              className={`h-2 w-2 rounded-full bg-primary ${
                i % 4 === 3 && i < 15 ? "mr-3" : "mr-1"
              }`}
            />
          ))}
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
          <FiLock size={12} />
          {t("home.why.encrypted", { defaultValue: "Encrypted" })}
        </span>
      </div>
    </div>
  );
}

function Chat() {
  const { t } = useTranslation();
  const loop = { duration: 8, repeat: Infinity, ease: "linear" };

  return (
    <div className="relative mx-auto flex h-48 w-full max-w-sm flex-col justify-center gap-3">
      <motion.div
        animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, 0] }}
        transition={{ ...loop, times: [0, 0.06, 0.92, 1] }}
        className="ms-auto max-w-[80%] rounded-2xl rounded-ee-sm border border-border bg-surface-2 px-4 py-2.5 text-sm"
      >
        {t("home.why.chatQ", { defaultValue: "Where's my order?" })}
      </motion.div>

      <motion.div
        animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
        transition={{ ...loop, times: [0, 0.12, 0.16, 0.34, 0.38, 1] }}
        className="absolute bottom-6 start-0 flex gap-1.5 rounded-2xl rounded-es-sm bg-accent/20 px-4 py-3"
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.7, delay: i * 0.12, repeat: Infinity }}
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
        ))}
      </motion.div>

      <motion.div
        animate={{ opacity: [0, 0, 1, 1, 0], y: [0, 12, 0, 0, 0] }}
        transition={{ ...loop, times: [0, 0.38, 0.44, 0.92, 1] }}
        className="me-auto max-w-[80%] rounded-2xl rounded-es-sm bg-accent px-4 py-2.5 text-sm font-semibold text-bg"
      >
        {t("home.why.chatA", { defaultValue: "Out for delivery, arrives today." })}
      </motion.div>
    </div>
  );
}

function Card({ index, icon: Icon, title, text, wide, children }) {
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const spot = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, rgba(139,92,246,0.22), transparent 70%)`;

  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  const onLeave = () => {
    mx.set(-300);
    my.set(-300);
  };

  return (
    <motion.article
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ delay: index * 0.1, duration: 0.7, ease }}
      className={`group relative flex min-h-[320px] flex-col overflow-hidden rounded-3xl border border-border bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-primary/60 ${
        wide ? "md:col-span-2 lg:flex-row lg:items-center lg:gap-10" : ""
      }`}
    >
      <motion.span
        aria-hidden
        style={{ background: spot }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-4 end-4 select-none font-heading text-8xl font-extrabold text-text/5 transition-transform duration-500 group-hover:scale-110"
      >
        0{index + 1}
      </span>

      <div className={`relative ${wide ? "lg:flex-1" : ""}`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
          <Icon size={22} />
        </span>
        <h3 className="mt-6 font-heading text-2xl font-bold lg:text-3xl">{title}</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{text}</p>
      </div>

      <div
        className={`relative mt-8 ${
          wide ? "lg:mt-0 lg:w-[46%] lg:shrink-0" : "mt-auto pt-8"
        }`}
      >
        {children}
      </div>
    </motion.article>
  );
}

const VALUES = [
  { id: "v1", icon: FiCheckCircle, wide: true, visual: <Seal /> },
  { id: "v2", icon: FiTruck, visual: <Route /> },
  { id: "v3", icon: FiLock, visual: <Vault /> },
  { id: "v4", icon: FiHeadphones, wide: true, visual: <Chat /> },
];

export default function Values() {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-24 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={t("aboutPage.values.eyebrow")}
          title={t("aboutPage.values.title")}
          text={t("aboutPage.values.text")}
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {VALUES.map(({ id, icon, wide, visual }, i) => (
            <Card
              key={id}
              index={i}
              icon={icon}
              wide={wide}
              title={t(`aboutPage.values.${id}.title`)}
              text={t(`aboutPage.values.${id}.text`)}
            >
              {visual}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}