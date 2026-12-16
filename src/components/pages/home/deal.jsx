import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiShoppingCart, FiStar, FiZap } from "react-icons/fi";
import MagneticButton from "../../common/magneticbutton";
import { products } from "../../../data/products";
import { useCart } from "../../../context/cartcontext";

const ease = [0.22, 1, 0.36, 1];

const deal =
  products.find((p) => p.oldPrice && p.oldPrice > p.price) || products[0];

const pad = (n) => String(n).padStart(2, "0");

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const total = Math.max(0, Math.floor((end.getTime() - now) / 1000));

  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function TimeBox({ value, label, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5, ease }}
      className="flex w-20 flex-col items-center rounded-2xl border border-border bg-bg/60 px-3 py-3 backdrop-blur-md sm:w-24"
    >
      <div className="h-9 overflow-hidden font-heading text-3xl font-extrabold leading-none text-accent sm:h-10 sm:text-4xl">
        <motion.span
          key={value}
          initial={{ y: "-70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, ease }}
          className="block"
        >
          {pad(value)}
        </motion.span>
      </div>
      <p className="mt-2 text-[11px] uppercase tracking-wider text-muted">
        {label}
      </p>
    </motion.div>
  );
}

export default function Deal() {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const { hours, minutes, seconds } = useCountdown();
  const ref = useRef(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), {
    stiffness: 120,
    damping: 18,
  });

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
  };

  const money = (v) =>
    new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(v);

  const old = deal.oldPrice || 0;
  const discount =
    old > deal.price ? Math.round((1 - deal.price / old) * 100) : 0;
  const to = `/product/${deal.id}`;

  return (
    <section
      id="deal"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease }}
        className="relative overflow-hidden rounded-3xl border border-border bg-surface/60 backdrop-blur-md"
      >
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-glow/20 blur-[120px]" />

        <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-bg">
              <FiZap />
              {t("home.deal.badge", { defaultValue: "Deal of the day" })}
            </span>

            <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight sm:text-4xl xl:text-5xl">
              {deal.name}
            </h2>

            <p className="mx-auto mt-4 max-w-md text-balance leading-relaxed text-muted lg:mx-0">
              {deal.description}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline justify-center gap-3 lg:justify-start">
              <span className="font-heading text-4xl font-extrabold text-accent sm:text-5xl">
                {money(deal.price)}
              </span>
              {old > deal.price && (
                <span className="text-lg text-muted line-through">
                  {money(old)}
                </span>
              )}
              {discount > 0 && (
                <span className="rounded-full border border-accent/60 px-3 py-1 text-sm font-bold text-accent">
                  -{discount}%
                </span>
              )}
            </div>

            <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-muted">
              {t("home.deal.endsIn", { defaultValue: "Offer ends in" })}
            </p>
            <div className="mt-3 flex justify-center gap-3 lg:justify-start">
              <TimeBox
                value={hours}
                label={t("home.deal.hours", { defaultValue: "Hours" })}
                delay={0.2}
              />
              <TimeBox
                value={minutes}
                label={t("home.deal.minutes", { defaultValue: "Minutes" })}
                delay={0.3}
              />
              <TimeBox
                value={seconds}
                label={t("home.deal.seconds", { defaultValue: "Seconds" })}
                delay={0.4}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => addToCart(deal)}
                  className="inline-flex min-w-44 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-7 py-4 font-semibold text-bg transition hover:brightness-110"
                >
                  <FiShoppingCart />
                  {t("home.deal.addToCart", { defaultValue: "Add to cart" })}
                </button>
              </MagneticButton>
              <MagneticButton>
                <Link
                  to={to}
                  className="inline-flex min-w-44 items-center justify-center whitespace-nowrap rounded-full border border-border bg-surface/50 px-7 py-4 font-semibold backdrop-blur-md transition-colors hover:border-accent hover:text-accent"
                >
                  {t("home.deal.viewProduct", {
                    defaultValue: "View product",
                  })}
                </Link>
              </MagneticButton>
            </div>
          </div>

          <div
            ref={ref}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className="relative mx-auto aspect-square w-full max-w-sm sm:max-w-md"
            style={{ perspective: 1200 }}
          >
            <div className="absolute inset-[8%] rounded-full bg-linear-to-br from-primary/60 via-glow/30 to-accent/20 blur-3xl" />

            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-dashed border-primary/40"
            />

            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              className="absolute inset-[10%] will-change-transform"
            >
              <Link
                to={to}
                data-cursor-text={t("home.deal.view", { defaultValue: "View" })}
                className="relative block h-full w-full overflow-hidden rounded-full border-2 border-glow/40 bg-surface"
              >
                <img
                  src={deal.image}
                  alt={deal.name}
                  onError={(e) => (e.target.style.display = "none")}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-br from-primary/30 via-transparent to-bg/50" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
              viewport={{ once: true }}
              transition={{
                opacity: { delay: 0.6, duration: 0.5 },
                scale: { delay: 0.6, duration: 0.5 },
                y: { delay: 0.6, duration: 4, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute left-0 top-[12%] z-20 flex items-center gap-2 rounded-2xl border border-border bg-surface/70 px-4 py-2.5 backdrop-blur-md"
            >
              <FiStar className="fill-current text-accent" />
              <span className="font-heading font-bold text-accent">
                {deal.rating.toFixed(1)}
              </span>
              <span className="text-xs text-muted">
                ({deal.reviews.toLocaleString()})
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
              viewport={{ once: true }}
              transition={{
                opacity: { delay: 0.8, duration: 0.5 },
                scale: { delay: 0.8, duration: 0.5 },
                y: { delay: 0.8, duration: 4.5, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute bottom-[10%] right-0 z-20 rounded-2xl border border-border bg-surface/70 px-4 py-2.5 backdrop-blur-md"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                {t("home.deal.left", {
                  n: 12,
                  defaultValue: "Only {{n}} left",
                })}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}