import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";
import { products } from "../../../data/products";
import { formatPrice } from "../../../utils/helpers";
import MagneticButton from "../../common/magneticbutton";

const ease = [0.22, 1, 0.36, 1];

function useReveal(ref) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let done = false;
    const check = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) {
        done = true;
        setShown(true);
        window.removeEventListener("scroll", check, true);
        window.removeEventListener("resize", check);
        clearInterval(timer);
      }
    };

    const timer = setInterval(check, 400);
    window.addEventListener("scroll", check, { passive: true, capture: true });
    window.addEventListener("resize", check);
    check();

    return () => {
      done = true;
      clearInterval(timer);
      window.removeEventListener("scroll", check, true);
      window.removeEventListener("resize", check);
    };
  }, [ref]);

  return shown;
}

function CountUp({ to, suffix = "", decimals = 0, run }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!run) return undefined;
    const controls = animate(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (n) => setValue(Number(n.toFixed(decimals))),
    });
    return () => controls.stop();
  }, [run, to, decimals]);

  return (
    <span>
      {value.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

function Floater({ id, className, depth, delay, sx, sy, show }) {
  const calm = useReducedMotion();
  const product = products.find((p) => p.id === id);
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);

  if (!product) return null;

  return (
    <motion.div style={{ x, y }} className={`absolute ${className}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 40 }}
        animate={
          show
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 0.85, y: 40 }
        }
        transition={{ delay: 0.3 + delay * 0.3, duration: 0.8, ease }}
      >
        <motion.div
          animate={calm ? undefined : { y: [0, -14, 0] }}
          transition={{
            duration: 5 + delay,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="rounded-3xl border border-white/15 bg-bg/60 p-2.5 shadow-2xl backdrop-blur-md"
        >
          <div className="h-36 w-full overflow-hidden rounded-2xl bg-surface-2">
            <img decoding="async"
              src={product.image}
              alt=""
              loading="lazy"
              onError={(e) => (e.target.style.display = "none")}
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-2.5 truncate px-1 text-sm font-semibold">
            {product.name}
          </p>
          <p className="px-1 pb-1 text-sm font-bold text-accent">
            {formatPrice(product.price)}
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Cta() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const boxRef = useRef(null);
  const revealed = useReveal(boxRef);
  const show = revealed || !!calm;
  const title = t("aboutPage.cta.title");

  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 18 });
  const sy = useSpring(py, { stiffness: 90, damping: 18 });
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(139,92,246,0.28), transparent 70%)`;

  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  const onLeave = () => {
    mx.set(-400);
    my.set(-400);
    px.set(0);
    py.set(0);
  };

  const stats = [
    {
      to: 20000,
      suffix: "+",
      decimals: 0,
      label: t("aboutPage.cta.statCustomers", { defaultValue: "Happy customers" }),
    },
    {
      to: 24,
      suffix: "",
      decimals: 0,
      label: t("aboutPage.cta.statCountries", { defaultValue: "Countries" }),
    },
    {
      to: 4.9,
      suffix: "",
      decimals: 1,
      label: t("aboutPage.cta.statRating", { defaultValue: "Average rating" }),
    },
  ];

  const trust = [
    [FiTruck, t("home.why.delivery.title", { defaultValue: "Free delivery" })],
    [FiRefreshCw, t("home.why.returns.title", { defaultValue: "30-day returns" })],
    [FiShield, t("home.why.payment.title", { defaultValue: "Secure payment" })],
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:pb-24 sm:px-6 lg:px-8">
      <div
        ref={boxRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative overflow-hidden rounded-[2rem] border border-border bg-linear-to-br from-primary/40 via-surface to-surface"
      >
        <motion.div
          aria-hidden
          animate={calm ? undefined : { x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        />
        <motion.div
          aria-hidden
          animate={calm ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-glow/15 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-40 [background-image:radial-gradient(color-mix(in_srgb,var(--color-text)_22%,transparent)_1px,transparent_1px)] [background-size:22px_22px]"
          style={{
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
        >
          <motion.div
            animate={calm ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            style={{ WebkitTextStroke: "1.5px var(--color-text)" }}
            className="flex w-max whitespace-nowrap font-heading text-[9rem] font-extrabold uppercase leading-none text-transparent opacity-[0.07]"
          >
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="px-8">
                Shop-Mart
              </span>
            ))}
          </motion.div>
        </div>
        <motion.div
          aria-hidden
          style={{ background: spot }}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative grid items-center gap-8 sm:gap-12 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:p-14">
          <div className="text-center lg:text-start">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-bg/40 px-4 py-2 text-xs font-semibold backdrop-blur-md sm:text-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {t("aboutPage.cta.eyebrow", {
                defaultValue: "Join 20,000+ happy customers",
              })}
            </motion.span>

            <h2
              aria-label={title}
              className="mt-6 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            >
              {title.split(" ").map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  aria-hidden
                  className="mr-[0.25em] inline-block overflow-hidden pb-[0.1em] align-bottom"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: show ? 0 : "110%" }}
                    transition={{ delay: 0.15 + i * 0.07, duration: 0.7, ease }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-muted lg:mx-0">
              {t("aboutPage.cta.text")}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <MagneticButton>
                <Link
                  to="/shop"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-semibold text-bg transition hover:brightness-110"
                >
                  {t("aboutPage.cta.shop")}
                  <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </MagneticButton>
              <MagneticButton>
                <Link
                  to="/contact"
                  className="inline-flex rounded-full border border-white/15 bg-bg/40 px-8 py-4 font-semibold backdrop-blur transition-colors hover:border-accent hover:text-accent"
                >
                  {t("aboutPage.cta.contact")}
                </Link>
              </MagneticButton>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted lg:justify-start">
              {trust.map(([Icon, label]) => (
                <span key={label} className="inline-flex items-center gap-2">
                  <Icon className="text-accent" />
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-8 text-center lg:text-start">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-heading text-2xl font-bold sm:text-3xl">
                    <CountUp
                      to={s.to}
                      suffix={s.suffix}
                      decimals={s.decimals}
                      run={show}
                    />
                  </p>
                  <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden h-[460px] lg:block">
            <motion.span
              aria-hidden
              animate={calm ? undefined : { rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-6 rounded-full border border-dashed border-primary/50"
            />
            <span
              aria-hidden
              className="absolute inset-16 rounded-full border border-border/60"
            />
            <Floater
              id="pulse-anc-headphones"
              className="left-[4%] top-0 w-56 -rotate-6"
              depth={26}
              delay={0}
              sx={sx}
              sy={sy}
              show={show}
            />
            <Floater
              id="nova-x1-pro"
              className="right-0 top-[30%] w-52 rotate-6"
              depth={44}
              delay={0.8}
              sx={sx}
              sy={sy}
              show={show}
            />
            <Floater
              id="orbit-watch-s2"
              className="bottom-0 left-[24%] w-48 -rotate-2"
              depth={16}
              delay={1.6}
              sx={sx}
              sy={sy}
              show={show}
            />
          </div>
        </div>
      </div>
    </section>
  );
}