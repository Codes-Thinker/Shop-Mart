import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowDown, FiChevronRight, FiZap } from "react-icons/fi";
import { categories } from "../../../data/categories";
import { products } from "../../../data/products";
import { categoryCounts } from "../../../hooks/useshopfilters";
import MagneticButton from "../../common/magneticbutton";
import GlobeScene from "./globescene";
import Spotlight from "./spotlight";

const tints = {
  all: "#8b5cf6",
  smartphones: "#8b5cf6",
  laptops: "#22d3ee",
  audio: "#ec4899",
  smartwatches: "#10b981",
  cameras: "#f59e0b",
  gaming: "#22c55e",
  tvs: "#3b82f6",
  tablets: "#a855f7",
  accessories: "#f97316",
  "smart-home": "#14b8a6",
};

const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&";

function Count({ value }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(mv, value, { duration: 1, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}

function Scramble({ text }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    let step = 0;
    const id = setInterval(() => {
      step += 2;
      setShown(
        [...text]
          .map((c, i) =>
            i < step || c === " "
              ? c
              : glyphs[Math.floor(Math.random() * glyphs.length)]
          )
          .join("")
      );
      if (step >= text.length) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [text]);

  return <span aria-label={text}>{shown}</span>;
}

function Line({ text, flow, delay }) {
  return (
    <span aria-hidden className="block [perspective:800px]">
      {[...text].map((char, i) => (
        <motion.span
          key={`${text}-${i}`}
          initial={{ rotateX: -90, opacity: 0, backgroundPosition: "0% 50%" }}
          animate={{
            rotateX: 0,
            opacity: 1,
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            rotateX: { delay: delay + i * 0.04, duration: 0.6 },
            opacity: { delay: delay + i * 0.04, duration: 0.3 },
            backgroundPosition: {
              delay: i * 0.15,
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            },
          }}
          style={
            flow
              ? { backgroundSize: "300% 100%" }
              : { WebkitTextStroke: "2px var(--color-text)" }
          }
          className={`inline-block whitespace-pre ${
            flow
              ? "bg-linear-to-r from-primary via-glow to-accent bg-clip-text text-transparent"
              : "text-transparent"
          }`}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

export default function ShopHeader({ shop }) {
  const { t } = useTranslation();
  const { filters, setCategory, setSale, reset } = shop;
  const id = filters.category;
  const sectionRef = useRef(null);
  const tint = tints[id] || tints.all;
  const chips = [{ id: "all" }, ...categories];

  const inCategory =
    id === "all" ? products : products.filter((p) => p.category === id);
  const deals = inCategory.filter((p) => p.oldPrice > p.price);
  const top = [...inCategory].sort((a, b) => b.rating - a.rating).slice(0, 5);

  const first = t("shop.hero.shopTop", { defaultValue: "Shop" });
  const second =
    id === "all"
      ? t("shop.all", { defaultValue: "All products" })
      : t(`categories.${id}`, { defaultValue: id });

  const stats = [
    {
      value: inCategory.length,
      label: t("shop.hero.statProducts", { defaultValue: "Products" }),
    },
    {
      value: new Set(inCategory.map((p) => p.brand)).size,
      label: t("shop.hero.statBrands", { defaultValue: "Brands" }),
    },
    {
      value: deals.length,
      label: t("shop.hero.statDeals", { defaultValue: "Deals" }),
    },
  ];

  const toGrid = () => {
    const bottom = sectionRef.current.getBoundingClientRect().bottom;
    window.scrollTo({
      top: window.scrollY + bottom - 80,
      behavior: "smooth",
    });
  };

  const button =
    "inline-flex items-center gap-2 whitespace-nowrap rounded-full px-7 py-4 font-semibold transition";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-border bg-linear-to-br from-[#2a2466] via-bg to-bg pt-20"
    >
      <motion.div
        initial={false}
        animate={{ backgroundColor: tint }}
        transition={{ duration: 0.8 }}
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full opacity-25 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 py-6 lg:min-h-[calc(100vh-10rem)] lg:grid-cols-[1.1fr_1fr]">
          <GlobeScene category={id} tint={tint} onSelect={setCategory} />

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex items-center gap-2 text-sm text-muted"
            >
              <Link to="/" className="hover:text-text">
                {t("nav.home")}
              </Link>
              <FiChevronRight className="text-xs" />
              <button
                type="button"
                onClick={() => setCategory("all")}
                className="hover:text-text"
              >
                {t("nav.shop")}
              </button>
            </nav>

            <h1
              aria-label={`${first} ${second}`}
              className={`font-heading font-extrabold leading-[1.1] tracking-tight ${
                second.length > 10
                  ? "text-5xl xl:text-6xl"
                  : "text-6xl lg:text-7xl xl:text-8xl"
              }`}
            >
              <Line text={first} delay={0} />
              <Line text={second} delay={0.15} flow />
            </h1>

            <p className="mt-4 min-h-14 max-w-md text-lg text-muted">
              <Scramble
                text={t(`shop.taglines.${id}`, { defaultValue: "" })}
              />
            </p>

            <div className="mt-4">
              <Spotlight key={id} items={top} />
            </div>

            <div className="mt-6 flex flex-wrap gap-4">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    toGrid();
                  }}
                  className={`${button} bg-accent text-bg hover:brightness-110`}
                >
                  {t("shop.hero.browse", { defaultValue: "Browse all" })}
                  <FiArrowDown />
                </button>
              </MagneticButton>
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => {
                    setSale(true);
                    toGrid();
                  }}
                  className={`${button} border border-border bg-surface/50 hover:border-accent hover:text-accent`}
                >
                  <FiZap />
                  {t("shop.hero.deals", { defaultValue: "Shop deals" })}
                </button>
              </MagneticButton>
            </div>

            <div className="mt-8 flex gap-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-heading text-3xl font-bold">
                    <Count value={s.value} />
                  </p>
                  <p className="text-sm text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-8 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((c) => {
            const active = id === c.id;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface/50 text-muted hover:border-primary hover:text-text"
                }`}
              >
                {c.id === "all"
                  ? t("shop.all", { defaultValue: "All products" })
                  : t(`categories.${c.id}`, { defaultValue: c.name })}
                <span className="ml-2 text-xs opacity-70">
                  {c.id === "all"
                    ? products.length
                    : categoryCounts[c.id] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}