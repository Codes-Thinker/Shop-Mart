import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiAward,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiTwitter,
} from "react-icons/fi";
import SectionTitle from "../../common/sectiontitle";

const ease = [0.22, 1, 0.36, 1];
const DURATION = 4;

const photoUrl = (id) =>
  `https://images.unsplash.com/photo-${id}?fm=jpg&q=80&w=640&h=640&fit=crop&crop=faces&auto=format`;

const MEMBERS = [
  {
    id: "emma",
    name: "Emma Johnson",
    role: "CEO & Founder",
    location: "United States",
    years: 15,
    photo: "1573496359142-b8d87734a5a2",
    bio: "Visionary leader who started Shop-Mart so buying tech would be simple, fast and honest. Sets the strategy and keeps every team pointed at the customer.",
    expertise: ["Strategy", "E-commerce", "Partnerships", "Leadership"],
    m1: "Retail Innovator Award 2024",
    m2: "Top 40 Under 40",
  },
  {
    id: "liam",
    name: "Liam Carter",
    role: "Head of Operations",
    location: "United Kingdom",
    years: 12,
    photo: "1560250097-0b93528c311a",
    bio: "Keeps every order moving from warehouse shelf to front door. Built the logistics network behind our two-day delivery promise.",
    expertise: ["Logistics", "Supply chain", "Planning", "Analytics"],
    m1: "Two-day delivery launched",
    m2: "99.2% on-time shipping",
  },
  {
    id: "sofia",
    name: "Sofia Rossi",
    role: "Creative Director",
    location: "Italy",
    years: 10,
    photo: "1544005313-94ddf0286df2",
    bio: "Shapes how Shop-Mart looks and feels, from the first banner to the last checkout button, and sweats every pixel so you do not have to.",
    expertise: ["Brand", "UI design", "Motion", "Photography"],
    m1: "Design Week Finalist 2025",
    m2: "Brand refresh led",
  },
  {
    id: "lucas",
    name: "Lucas Meyer",
    role: "Head of Engineering",
    location: "Germany",
    years: 11,
    photo: "1507003211169-0a1dd7228f2d",
    bio: "Leads the engineers who keep the store fast and reliable, even on the busiest sale days. Believes good software feels invisible.",
    expertise: ["React", "Node.js", "AWS", "Performance"],
    m1: "Zero-downtime launch",
    m2: "Page speed cut by 60%",
  },
  {
    id: "chloe",
    name: "Chloé Dubois",
    role: "Customer Support Lead",
    location: "France",
    years: 8,
    photo: "1580489944761-15a19d654956",
    bio: "Leads the team that answers at any hour, with real people and real fixes. Turns tricky problems into loyal customers.",
    expertise: ["Support", "Training", "Empathy", "Quality"],
    m1: "4.9 satisfaction score",
    m2: "24/7 team built",
  },
];

const SLOTS = [
  { x: 50, y: 50, size: 42 },
  { x: 50, y: 9, size: 17 },
  { x: 91, y: 50, size: 17 },
  { x: 50, y: 91, size: 17 },
  { x: 9, y: 50, size: 17 },
];

const RINGS = [82, 62, 48];

const initials = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("");

function CountUp({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 0.8,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return <span ref={ref}>{n}</span>;
}

function Avatar({ member, slot, onPick }) {
  const [failed, setFailed] = useState(false);
  const pos = SLOTS[slot];
  const center = slot === 0;

  return (
    <motion.button
      type="button"
      disabled={center}
      aria-label={member.name}
      aria-current={center}
      onClick={onPick}
      initial={false}
      animate={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.size}%` }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      className={`absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${
        center
          ? "z-10 bg-linear-to-br from-primary via-glow to-primary p-[3px] shadow-[0_0_80px_-10px] shadow-primary/60"
          : "z-20 bg-border p-[2px] hover:scale-110 hover:bg-primary"
      }`}
    >
      <span className="block h-full w-full overflow-hidden rounded-full bg-surface-2">
        {failed ? (
          <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary to-glow font-heading text-lg font-extrabold text-white sm:text-2xl">
            {initials(member.name)}
          </span>
        ) : (
          <img decoding="async"
            src={photoUrl(member.photo)}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        )}
      </span>
    </motion.button>
  );
}

function Details({ member }) {
  const { t } = useTranslation();
  const base = `aboutPage.team.members.${member.id}`;
  const chip =
    "rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-primary";
  const label =
    "flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted";
  const social =
    "flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary";

  return (
    <motion.div
      key={member.id}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease }}
    >
      <span className="block h-1 w-14 rounded-full bg-accent" />
      <h3 className="mt-5 font-heading text-4xl font-extrabold leading-tight tracking-tight lg:text-5xl">
        {member.name}
      </h3>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="rounded-full bg-primary px-5 py-2 text-sm font-bold uppercase tracking-wider text-white">
          {t(`${base}.role`, { defaultValue: member.role })}
        </span>
        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
          <FiMapPin className="text-primary" />
          {t(`${base}.location`, { defaultValue: member.location })}
        </span>
        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>
            <CountUp value={member.years} />+{" "}
            {t("aboutPage.team.yearsExp", { defaultValue: "years exp" })}
          </span>
        </span>
      </div>

      <p className="mt-5 leading-relaxed text-muted sm:text-lg">
        {t(`${base}.bio`, { defaultValue: member.bio })}
      </p>

      <p className={`${label} mt-6`}>
        <FiAward className="text-primary" />
        {t("aboutPage.team.expertise", { defaultValue: "Expertise" })}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {member.expertise.map((item) => (
          <span key={item} className={chip}>
            {item}
          </span>
        ))}
      </div>

      <p className={`${label} mt-6`}>
        <FiAward className="text-primary" />
        {t("aboutPage.team.milestones", { defaultValue: "Key milestones" })}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {["m1", "m2"].map((key) => (
          <span key={key} className={`${chip} flex items-center gap-2 rounded-full`}>
            <FiAward className="text-primary" />
            {t(`${base}.${key}`, { defaultValue: member[key] })}
          </span>
        ))}
      </div>

      <div className="mt-6 flex gap-3 border-t border-border pt-5">
        <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className={social}>
          <FiLinkedin />
        </a>
        <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="Twitter" className={social}>
          <FiTwitter />
        </a>
        <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className={social}>
          <FiGithub />
        </a>
        <a href="mailto:hello@shop-mart.com" aria-label="Email" className={social}>
          <FiMail />
        </a>
      </div>
    </motion.div>
  );
}

export default function Team() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef, { amount: 0.3 });
  const [order, setOrder] = useState(MEMBERS.map((_, i) => i));
  const [paused, setPaused] = useState(false);

  const progress = useMotionValue(0);
  const rotate = useTransform(progress, [0, 1], [0, 360]);

  const running = inView && !paused && !calm;

  const swapTo = (prev, slot) => {
    const next = [...prev];
    [next[0], next[slot]] = [next[slot], next[0]];
    return next;
  };

  const pick = (slot) => {
    progress.set(0);
    setOrder((prev) => swapTo(prev, slot));
  };

  useEffect(() => {
    if (!running) return;
    const controls = animate(progress, 1, {
      duration: DURATION * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        progress.set(0);
        setOrder((prev) => swapTo(prev, prev.indexOf((prev[0] + 1) % MEMBERS.length)));
      },
    });
    return () => controls.stop();
  }, [running, order, progress]);

  const active = MEMBERS[order[0]];

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden border-t border-border bg-surface/40 py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-1/3 h-96 w-96 rounded-full bg-primary/15 blur-[140px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow={t("aboutPage.team.eyebrow")}
            title={t("aboutPage.team.title")}
            text={t("aboutPage.team.text")}
          />

          <div
            ref={wrapRef}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="mt-14 grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease }}
              className="mx-auto w-full max-w-[34rem]"
            >
              <div className="relative aspect-square w-full">
                {RINGS.map((size) => (
                  <span
                    key={size}
                    aria-hidden
                    style={{ width: `${size}%`, height: `${size}%` }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border"
                  />
                ))}

                <motion.span
                  aria-hidden
                  style={{ rotate, width: "62%", height: "62%" }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <span className="absolute -top-1.5 left-1/2 flex h-3 w-3 -translate-x-1/2 items-center justify-center">
                    <span className="absolute h-6 w-6 animate-ping rounded-full border border-accent/60" />
                    <span className="h-3 w-3 rounded-full bg-accent" />
                  </span>
                </motion.span>

                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[48%] w-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 blur-3xl"
                />

                {MEMBERS.map((member, i) => {
                  const slot = order.indexOf(i);
                  return (
                    <Avatar
                      key={member.id}
                      member={member}
                      slot={slot}
                      onPick={() => pick(slot)}
                    />
                  );
                })}
              </div>
              <p className="mt-4 text-center text-sm text-muted">
                {t("aboutPage.team.orbitHint", {
                  defaultValue: "Click a portrait to meet them.",
                })}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: 0.1, ease }}
              className="rounded-3xl border border-border bg-surface/70 p-7 backdrop-blur sm:p-8 lg:min-h-[34rem]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <Details key={active.id} member={active} />
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}