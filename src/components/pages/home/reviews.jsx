import { useCallback, useRef, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiCheckCircle,
  FiStar,
} from "react-icons/fi";
import { FaQuoteLeft } from "react-icons/fa6";
import MagneticButton from "../../common/magneticbutton";
import { products } from "../../../data/products";

const ease = [0.22, 1, 0.36, 1];
const SECONDS = 6;

const portrait = (path) => `/images/people/${path.replace("/", "-")}.jpg`;

const reviews = [
  {
    id: "r1",
    name: "Sarah M.",
    avatar: portrait("women/44"),
    productId: "nova-x1-pro",
    rating: 5,
    text: "The camera is unreal and it arrived in two days. Setup took five minutes.",
  },
  {
    id: "r2",
    name: "Karim B.",
    avatar: portrait("men/32"),
    productId: "aero-book-15",
    rating: 5,
    text: "Fast, quiet, and the screen is gorgeous. Best laptop I've owned for work.",
  },
  {
    id: "r3",
    name: "Lina D.",
    avatar: portrait("women/68"),
    productId: "pulse-anc-headphones",
    rating: 5,
    text: "The noise cancelling is spot on. I wear them on the train every day.",
  },
  {
    id: "r4",
    name: "Youssef A.",
    avatar: portrait("men/75"),
    productId: "vortex-console",
    rating: 4,
    text: "Games load instantly and it runs cool. Delivery was a day late, but support sorted it fast.",
  },
  {
    id: "r5",
    name: "Emma R.",
    avatar: portrait("women/12"),
    productId: "orbit-watch-s2",
    rating: 5,
    text: "Battery lasts days and the display is bright outdoors. Great value for the price.",
  },
  {
    id: "r6",
    name: "Omar T.",
    avatar: portrait("men/46"),
    productId: "lumen-mirrorless-24",
    rating: 5,
    text: "Sharp photos right out of the box. The kit lens is better than I expected.",
  },
];

const byId = Object.fromEntries(products.map((p) => [p.id, p]));

function Stars({ value, size = "h-5 w-5" }) {
  return (
    <div className="flex items-center gap-1 text-accent">
      {[1, 2, 3, 4, 5].map((n) => (
        <FiStar
          key={n}
          className={`${size} ${n <= value ? "fill-current" : "opacity-30"}`}
        />
      ))}
    </div>
  );
}

function Slide({ review, direction }) {
  const { t, i18n } = useTranslation();
  const product = byId[review.productId];

  const money = (v) =>
    new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(v);

  return (
    <motion.div
      key={review.id}
      initial={{ opacity: 0, x: direction * 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: direction * -50 }}
      transition={{ duration: 0.5, ease }}
      className="flex h-full flex-col justify-between"
    >
      <div>
        <FaQuoteLeft className="text-5xl text-primary/50" />
        <p className="mt-6 font-heading text-xl font-medium leading-snug sm:text-2xl lg:text-3xl">
          {t(`home.reviews.items.${review.id}`, { defaultValue: review.text })}
        </p>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-primary/60 bg-linear-to-br from-primary to-glow">
              <span className="absolute inset-0 flex items-center justify-center font-heading text-lg font-bold text-white">
                {review.name[0]}
              </span>
              <img loading="lazy" decoding="async"
                src={review.avatar}
                alt={review.name}
                onError={(e) => (e.target.style.display = "none")}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="font-heading text-lg font-bold">{review.name}</p>
              <p className="inline-flex items-center gap-1.5 text-sm text-muted">
                <FiCheckCircle className="text-primary" />
                {t("home.reviews.verifiedBuyer", {
                  defaultValue: "Verified buyer",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Stars value={review.rating} />
            <span className="font-heading text-lg font-bold">
              {review.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {product && (
          <Link
            to={`/product/${product.id}`}
            className="group mt-6 flex items-center gap-4 border-t border-border pt-5"
          >
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
              <img loading="lazy" decoding="async"
                src={product.image}
                alt=""
                onError={(e) => (e.target.style.display = "none")}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">
                {t("home.reviews.bought", { defaultValue: "Bought" })}
              </p>
              <p className="truncate font-semibold transition-colors group-hover:text-accent">
                {product.name}
              </p>
            </div>
            <span className="hidden font-heading font-bold sm:block">
              {money(product.price)}
            </span>
            <FiArrowUpRight className="shrink-0 text-xl text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        )}
      </div>
    </motion.div>
  );
}

function Dot({ active, progress, onClick, label }) {
  const width = useTransform(progress, (p) => `${p * 100}%`);

  return (
    <button
      type="button"
      data-cursor="off"
      onClick={onClick}
      aria-label={label}
      className={`relative h-2 overflow-hidden rounded-full [background-clip:padding-box] [@media(pointer:coarse)]:h-6 [@media(pointer:coarse)]:border-y-8 [@media(pointer:coarse)]:border-transparent transition-all duration-500 ${
        active ? "w-20 bg-border" : "w-2 bg-border hover:bg-muted"
      }`}
    >
      {active && (
        <motion.span
          style={{ width }}
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
        />
      )}
    </button>
  );
}

export default function Reviews() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [state, setState] = useState({ index: 0, dir: 1 });
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(0);
  const idle = useRef(false);

  const go = useCallback(
    (to, dir) => {
      progress.set(0);
      setState((s) => {
        const next = (to + reviews.length) % reviews.length;
        return { index: next, dir: dir ?? (next >= s.index ? 1 : -1) };
      });
    },
    [progress]
  );

  useAnimationFrame((_, delta) => {
    if (paused || reduce || idle.current) return;
    const p = progress.get() + delta / (SECONDS * 1000);
    if (p >= 1) go(state.index + 1, 1);
    else progress.set(p);
  });

  const review = reviews[state.index];

  const arrow =
    "flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface/60 transition-colors hover:border-primary hover:bg-primary hover:text-white";

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="reviews"
        className="relative overflow-hidden bg-linear-to-b from-bg via-primary/15 to-bg py-12 sm:py-24"
      >
        <div className="pointer-events-none absolute left-1/2 top-10 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-primary/25 blur-[140px]" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-8 sm:gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.55fr] lg:gap-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="text-center lg:pt-6 lg:text-left"
          >
            <h2 className="font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
              {t("home.reviews.title", { defaultValue: "Loved by customers" })}
            </h2>

            <p className="mx-auto mt-5 max-w-md leading-relaxed text-muted lg:mx-0">
              {t("home.reviews.description", {
                defaultValue:
                  "Real reviews from people who bought, used and kept coming back. See why they trust Shop-Mart for their tech.",
              })}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3 lg:justify-start">
              <span className="font-heading text-4xl font-extrabold">4.9</span>
              <div>
                <Stars value={5} size="h-4 w-4" />
                <p className="mt-1 text-xs text-muted">
                  {t("home.reviews.based", {
                    defaultValue: "From 20,000+ happy customers",
                  })}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <MagneticButton>
                <Link
                  to="/shop"
                  className="inline-flex min-w-40 items-center justify-center whitespace-nowrap rounded-full bg-accent px-7 py-4 font-semibold text-bg transition hover:brightness-110"
                >
                  {t("home.reviews.shop", { defaultValue: "Shop now" })}
                </Link>
              </MagneticButton>
              <MagneticButton>
                <a
                  href="#categories"
                  className="inline-flex min-w-40 items-center justify-center whitespace-nowrap rounded-full border border-border bg-surface/50 px-7 py-4 font-semibold backdrop-blur-md transition-colors hover:border-primary hover:text-primary"
                >
                  {t("home.reviews.explore", { defaultValue: "Browse categories" })}
                </a>
              </MagneticButton>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
            className="min-w-0"
          >
            <div className="mb-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => go(state.index - 1, -1)}
                aria-label={t("home.reviews.prev", { defaultValue: "Previous" })}
                className={arrow}
              >
                <FiArrowLeft />
              </button>
              <button
                type="button"
                onClick={() => go(state.index + 1, 1)}
                aria-label={t("home.reviews.next", { defaultValue: "Next" })}
                className={arrow}
              >
                <FiArrowRight />
              </button>
            </div>

            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              dragSnapToOrigin
              onDragStart={() => (idle.current = true)}
              onDragEnd={(_, info) => {
                idle.current = false;
                if (info.offset.x < -70) go(state.index + 1, 1);
                else if (info.offset.x > 70) go(state.index - 1, -1);
              }}
              className="touch-pan-y overflow-hidden rounded-3xl border border-border bg-surface/70 p-6 backdrop-blur-md sm:p-10"
              style={{ minHeight: 420 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <Slide key={review.id} review={review} direction={state.dir} />
              </AnimatePresence>
            </motion.div>

            <div className="mt-6 flex items-center justify-center gap-2 lg:justify-start">
              {reviews.map((r, i) => (
                <Dot
                  key={r.id}
                  active={i === state.index}
                  progress={progress}
                  label={`${i + 1}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}