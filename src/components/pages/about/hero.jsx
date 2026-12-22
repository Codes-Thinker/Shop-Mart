import { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight, FiGlobe, FiTruck } from "react-icons/fi";
import { products } from "../../../data/products";
import Globe from "./globe";

const ease = [0.22, 1, 0.36, 1];
const headingClass =
  "font-heading text-[clamp(2.6rem,9vw,4.5rem)] font-extrabold leading-[0.95] tracking-tight sm:text-[clamp(3rem,8vw,5.5rem)] lg:text-[clamp(3rem,5.2vw,6rem)]";

function Chip({ icon: Icon, label, className, delay }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }}
      className={`absolute flex items-center gap-3 rounded-2xl border border-border bg-surface/70 px-4 py-2.5 shadow-xl backdrop-blur-md ${className}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-bg">
        <Icon size={15} />
      </span>
      <span className="whitespace-nowrap text-sm font-semibold">{label}</span>
    </motion.div>
  );
}

function Network() {
  const ref = useRef(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || calm) return undefined;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -999, y: -999 };
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let nodes = [];

    const resize = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = Array.from({ length: Math.min(70, Math.floor(w / 22)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.2 + Math.random() * 1.6,
      }));
    };

    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(139, 92, 246, 0.95)";
      ctx.beginPath();
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        ctx.moveTo(n.x + n.r, n.y);
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      }
      ctx.fill();

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.5 * (1 - d / 130)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 190) {
          ctx.strokeStyle = `rgba(200, 245, 66, ${0.8 * (1 - dm / 190)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (visible && !document.hidden) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [calm]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: "linear-gradient(to bottom, black 55%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
      }}
    />
  );
}

function Pill({ id, ghost, delay }) {
  const product = products.find((p) => p.id === id);

  return (
    <motion.span
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: "1.5em", opacity: 1 }}
      transition={{ delay, duration: 0.8, ease }}
      style={ghost ? { visibility: "hidden" } : undefined}
      className="mx-[0.1em] inline-block h-[0.7em] overflow-hidden rounded-full border border-border bg-linear-to-br from-primary to-glow align-middle"
    >
      {product && (
        <img
          src={product?.image}
          alt=""
          onError={(e) => (e.target.style.display = "none")}
          className="h-full w-full object-cover transition-transform duration-700 hover:scale-125"
        />
      )}
    </motion.span>
  );
}

function Title({ ghost }) {
  const { t } = useTranslation();

  const line = (i, children) => (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ delay: 0.1 + i * 0.12, duration: 0.8, ease }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );

  return (
    <>
      {line(
        0,
        <>
          {t("aboutPage.hero.l1")}
          <Pill id="pulse-anc-headphones" ghost={ghost} delay={0.7} />
        </>
      )}
      {line(1, t("aboutPage.hero.l2"))}
      {line(
        2,
        <>
          {t("aboutPage.hero.l3")}
          <Pill id="nova-x1-pro" ghost={ghost} delay={0.9} />
          {t("aboutPage.hero.l4")}
        </>
      )}
    </>
  );
}

export default function Hero() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const sectionRef = useRef(null);
  const headRef = useRef(null);
  const idle = useRef(null);
  const inView = useInView(sectionRef, { amount: 0.1 });

  const px = useMotionValue(-600);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 24 });
  const sy = useSpring(py, { stiffness: 120, damping: 24 });
  const mask = useMotionTemplate`radial-gradient(260px circle at ${sx}px ${sy}px, black 0%, black 35%, transparent 100%)`;

  const startIdle = useCallback(() => {
    if (calm || !headRef.current) return;
    const { offsetWidth, offsetHeight } = headRef.current;
    py.set(offsetHeight * 0.5);
    idle.current?.stop();
    idle.current = animate(px, [-200, offsetWidth + 200], {
      duration: 6,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
  }, [calm, px, py]);

  useEffect(() => {
    if (!inView) {
      idle.current?.stop();
      return undefined;
    }
    const id = setTimeout(startIdle, 800);
    return () => {
      clearTimeout(id);
      idle.current?.stop();
    };
  }, [inView, startIdle]);

  const onMove = (e) => {
    if (calm || !headRef.current) return;
    idle.current?.stop();
    const r = headRef.current.getBoundingClientRect();
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMove}
      onMouseLeave={startIdle}
      className="relative flex flex-col justify-between gap-10 overflow-hidden px-4 pb-10 sm:pb-16 pt-24 sm:pt-36 lg:min-h-screen lg:pb-20 sm:px-6 lg:px-8"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_at_50%_100%,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_65%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 flex justify-between px-4 opacity-[0.06] sm:px-6 lg:px-8"
        style={{
          maskImage: "linear-gradient(to bottom, black 55%, transparent 92%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 55%, transparent 92%)",
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="h-full w-px bg-text" />
        ))}
      </div>
      <Network />

      <div className="pointer-events-none absolute right-4 top-[54%] hidden aspect-square w-[min(34rem,38vw)] -translate-y-1/2 lg:block xl:right-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1, ease }}
          className="relative h-full w-full"
        >
          <Globe />
          <Chip
            icon={FiGlobe}
            label={t("aboutPage.hero.globeCountries", {
              defaultValue: "24 countries",
            })}
            className="-left-[4%] top-[6%]"
            delay={0}
          />
          <Chip
            icon={FiTruck}
            label={t("aboutPage.hero.globeDelivery", {
              defaultValue: "2-day delivery",
            })}
            className="bottom-[8%] right-0"
            delay={1.2}
          />
        </motion.div>
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-widest"
        >
          <span className="inline-flex items-center gap-2 text-accent">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            {t("aboutPage.hero.eyebrow")}
          </span>
          <span className="text-muted">{t("aboutPage.hero.est")}</span>
        </motion.div>

        <div className="mt-10">
          <div ref={headRef} className="relative lg:max-w-[60%]">
            <h1 className={`${headingClass} text-text`}>
              <Title />
            </h1>
            <motion.div
              aria-hidden
              style={{ maskImage: mask, WebkitMaskImage: mask }}
              className={`${headingClass} pointer-events-none absolute inset-0 text-accent`}
            >
              <Title ghost />
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.7, ease }}
        className="relative mx-auto mt-10 sm:mt-16 w-full max-w-7xl"
      >
        <div className="max-w-md">
          <p className="text-lg text-muted">{t("aboutPage.hero.text")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-bg transition-transform hover:scale-105"
            >
              {t("aboutPage.hero.shop")}
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-border bg-surface/60 px-7 py-3.5 font-semibold transition-colors hover:border-accent hover:text-accent"
            >
              {t("aboutPage.hero.contact")}
            </Link>
          </div>
        </div>
      </motion.div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-bg"
      />
    </section>
  );
}