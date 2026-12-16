import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight } from "react-icons/fi";
import MagneticButton from "../../common/magneticbutton";

const ease = [0.22, 1, 0.36, 1];
const slideSeconds = 6;

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?fm=jpg&q=80&w=1200&auto=format&fit=crop`;

const slides = [
  {
    image: photo("1663551419713-c4bc4052425f"),
    chips: [
      ["200MP", "chipCamera", "Camera"],
      ["120Hz", "chipDisplay", "Display"],
      ["5G", "chipNetwork", "Network"],
    ],
  },
  {
    image: photo("1756388371476-2aff24d6fddb"),
    chips: [
      ["RGB", "chipLighting", "Lighting"],
      ["1ms", "chipResponse", "Response"],
      ["BT 5.3", "chipConnection", "Connection"],
    ],
  },
  {
    image: photo("1697206791722-064af2d4eb25"),
    chips: [
      ["1ms", "chipResponse", "Response"],
      ["40h", "chipBattery", "Battery"],
      ["BT 5.3", "chipConnection", "Connection"],
    ],
  },
  {
    image: photo("1486492440844-ebc195542a40"),
    chips: [
      ["45MP", "chipCamera", "Camera"],
      ["8K", "chipVideo", "Video"],
      ["Wi-Fi", "chipNetwork", "Network"],
    ],
  },
];

const chipPositions = [
  "left-0 top-[14%]",
  "right-0 top-[38%]",
  "bottom-[10%] left-[6%]",
];

function HeadlineLine({ text, delay, className = "" }) {
  const words = text.split(" ");
  let count = 0;

  return (
    <span className={`block ${className}`}>
      {words.map((word, w) => (
        <span
          key={w}
          className="mr-[0.25em] inline-block overflow-hidden pb-[0.1em] align-bottom"
        >
          {word.split("").map((char, i) => {
            const d = delay + count++ * 0.03;
            return (
              <motion.span
                key={i}
                initial={{ y: "115%" }}
                animate={{ y: 0 }}
                transition={{ delay: d, duration: 0.6, ease }}
                className="inline-block"
              >
                {char}
              </motion.span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

function Counter({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

function SpecChip({ className, value, label, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
      transition={{
        opacity: { delay, duration: 0.5 },
        scale: { delay, duration: 0.5 },
        y: { delay, duration: 4, repeat: Infinity, ease: "easeInOut" },
      }}
      className={`absolute z-20 rounded-2xl border border-border bg-surface/70 px-4 py-2.5 backdrop-blur-md ${className}`}
    >
      <p className="font-heading text-lg font-bold leading-none text-accent">
        {value}
      </p>
      <p className="mt-1 whitespace-nowrap text-[11px] uppercase tracking-wider text-muted">
        {label}
      </p>
    </motion.div>
  );
}

export default function Hero() {
  const { t, i18n } = useTranslation();

  const [baseDelay] = useState(() =>
    sessionStorage.getItem("sm_loaded") ? 0.1 : 2.7
  );

  const [index, setIndex] = useState(0);
  const [cycled, setCycled] = useState(false);

  const nextSlide = () => {
    setCycled(true);
    setIndex((i) => (i + 1) % slides.length);
  };

  const ready = useRef(false);
  useEffect(() => {
    ready.current = true;
  }, []);
  const headDelay = ready.current ? 0.05 : baseDelay;

  const sectionRef = useRef(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useMotionValue(-1000);
  const my = useMotionValue(-1000);

  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), {
    stiffness: 120,
    damping: 18,
  });
  const glowX = useTransform(px, [-0.5, 0.5], [30, -30]);
  const glowY = useTransform(py, [-0.5, 0.5], [30, -30]);

  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(139,92,246,0.22), transparent 70%)`;

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = sectionRef.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
    mx.set(-1000);
    my.set(-1000);
  };

  const fadeUp = (delay) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: baseDelay + delay, duration: 0.7, ease },
  });

  const stats = [
    { to: 500, suffix: "+", label: t("home.hero.statProducts") },
    { to: 20000, suffix: "+", label: t("home.hero.statCustomers") },
    { to: 50, suffix: "+", label: t("home.hero.statBrands") },
  ];

  const buttonClass =
    "inline-flex min-w-44 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-4 font-semibold";

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative flex min-h-screen items-center overflow-hidden pb-20 pt-28 lg:pt-32"
    >
      <div className="absolute inset-0 bg-linear-to-b from-bg/60 via-bg/80 to-bg" />

      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-primary/25 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-glow/15 blur-[130px]" />
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: spotlight }}
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="min-w-0 text-center lg:text-left">
          <motion.div
            {...fadeUp(0)}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-2 text-xs font-medium backdrop-blur-md sm:text-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {t("home.hero.badge")}
          </motion.div>

          <h1
            key={i18n.language}
            className="font-heading text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl"
          >
            <HeadlineLine text={t("home.hero.titleStart")} delay={headDelay} />
            <HeadlineLine
              text={t("home.hero.titleHighlight")}
              delay={headDelay + 0.15}
              className="bg-linear-to-r from-primary via-glow to-accent bg-clip-text text-transparent"
            />
            <HeadlineLine
              text={t("home.hero.titleEnd")}
              delay={headDelay + 0.3}
            />
          </h1>

          <motion.p
            {...fadeUp(0.9)}
            className="mx-auto mt-6 max-w-lg text-balance text-base leading-relaxed text-muted sm:text-lg lg:mx-0"
          >
            {t("home.hero.subtitle")}
          </motion.p>

          <motion.div
            {...fadeUp(1.05)}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            <MagneticButton>
              <Link
                to="/shop"
                className={`${buttonClass} group bg-accent text-bg transition hover:brightness-110`}
              >
                {t("home.hero.ctaPrimary")}
                <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <a
                href="#categories"
                className={`${buttonClass} border border-border bg-surface/50 backdrop-blur-md transition-colors hover:border-accent hover:text-accent`}
              >
                {t("home.hero.ctaSecondary")}
              </a>
            </MagneticButton>
          </motion.div>

          <motion.div
            {...fadeUp(1.2)}
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-8 text-center lg:text-left"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-heading text-2xl font-bold sm:text-3xl">
                  <Counter to={s.to} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: baseDelay + 0.4, duration: 1, ease }}
          className="relative mx-auto flex aspect-square w-full min-w-0 max-w-md items-center justify-center sm:max-w-lg"
          style={{ perspective: 1200 }}
        >
          <motion.div
            style={{ x: glowX, y: glowY }}
            className="absolute inset-[10%] rounded-full bg-linear-to-br from-primary/60 via-glow/30 to-accent/20 blur-3xl"
          />

          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="absolute inset-[16%] will-change-transform"
          >
            <div className="relative h-full w-full overflow-hidden rounded-full bg-surface">
              <AnimatePresence>
                <motion.img
                  key={index}
                  src={slides[index].image}
                  alt={t("home.hero.imageAlt")}
                  onError={(e) => (e.target.style.display = "none")}
                  initial={{ opacity: 0, scale: 1.15 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 1, ease }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-linear-to-br from-primary/30 via-transparent to-bg/60" />
            </div>
          </motion.div>

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[4%] rounded-full border border-dashed border-primary/40"
          />
          <motion.div
            key={`orbit-${index}`}
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: slideSeconds, ease: "linear" }}
            onAnimationComplete={nextSlide}
            className="absolute inset-[16%] rounded-full border-2 border-glow/40"
          >
            <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_20px_var(--color-accent)]" />
          </motion.div>

          <Fragment key={index}>
            {chipPositions.map((position, i) => (
              <SpecChip
                key={i}
                delay={cycled ? 0.2 + i * 0.15 : baseDelay + 1.2 + i * 0.2}
                className={position}
                value={slides[index].chips[i][0]}
                label={t(`home.hero.${slides[index].chips[i][1]}`, {
                  defaultValue: slides[index].chips[i][2],
                })}
              />
            ))}
          </Fragment>
        </motion.div>
      </div>

      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-widest text-muted sm:flex">
        <span>{t("home.hero.scroll")}</span>
        <div className="flex h-9 w-5 justify-center rounded-full border border-muted/50 pt-2">
          <motion.span
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="h-1.5 w-1 rounded-full bg-accent"
          />
        </div>
      </div>
    </section>
  );
}