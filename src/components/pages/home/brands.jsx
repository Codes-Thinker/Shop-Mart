import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import {
  SiAcer,
  SiApple,
  SiAsus,
  SiBose,
  SiDell,
  SiGoogle,
  SiHp,
  SiJbl,
  SiLenovo,
  SiLg,
  SiNikon,
  SiPlaystation,
  SiRazer,
  SiSamsung,
  SiSony,
  SiXiaomi,
} from "react-icons/si";

const ease = [0.22, 1, 0.36, 1];

const ratio = { icon: 0.38, mid: 0.56, wide: 0.74 };

const brands = [
  { name: "Apple", icon: SiApple, color: "#ffffff", size: "icon", tag: "Phones, laptops and wearables" },
  { name: "Samsung", icon: SiSamsung, color: "#4f6bff", size: "wide", tag: "Galaxy phones, TVs and displays" },
  { name: "Sony", icon: SiSony, color: "#ffffff", size: "wide", tag: "Audio, cameras and TVs" },
  { name: "Xiaomi", icon: SiXiaomi, color: "#ff6900", size: "icon", tag: "Smartphones and smart home" },
  { name: "Google", icon: SiGoogle, color: "#4285f4", size: "icon", tag: "Pixel phones and Nest devices" },
  { name: "LG", icon: SiLg, color: "#e6296b", size: "mid", tag: "OLED TVs and displays" },
  { name: "Bose", icon: SiBose, color: "#ffffff", size: "wide", tag: "Premium headphones and speakers" },
  { name: "JBL", icon: SiJbl, color: "#ff3b1f", size: "icon", tag: "Portable speakers and audio" },
  { name: "Dell", icon: SiDell, color: "#1ea7e8", size: "icon", tag: "Laptops and monitors" },
  { name: "HP", icon: SiHp, color: "#1aa7e8", size: "icon", tag: "Laptops and printers" },
  { name: "Lenovo", icon: SiLenovo, color: "#e2231a", size: "wide", tag: "ThinkPad and Legion laptops" },
  { name: "ASUS", icon: SiAsus, color: "#3b8bff", size: "wide", tag: "Laptops and gaming gear" },
  { name: "Acer", icon: SiAcer, color: "#83b81a", size: "wide", tag: "Laptops and monitors" },
  { name: "Razer", icon: SiRazer, color: "#44d62c", size: "icon", tag: "Gaming peripherals" },
  { name: "PlayStation", icon: SiPlaystation, color: "#2f8cff", size: "icon", tag: "Consoles and controllers" },
  { name: "Nikon", icon: SiNikon, color: "#ffe100", size: "mid", tag: "Cameras and lenses" },
];

const n = brands.length;
const glowOf = (c) => (c === "#ffffff" ? "#8b5cf6" : c);

export default function Brands() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(1200);
  const boxRef = useRef(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const go = useCallback((to) => setIndex(((to % n) + n) % n), []);

  useEffect(() => {
    if (paused || reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % n), 3200);
    return () => clearInterval(id);
  }, [paused, reduce, index]);

  const itemW = width < 640 ? 104 : width < 1024 ? 148 : 176;
  const tile = itemW - 16;
  const pad = Math.round(tile * 0.125) + 10;
  const stageH = Math.round(tile * 1.25) + 20;

  const active = brands[index];
  const slug = active.name.toLowerCase();

  const arrow =
    "absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/80 backdrop-blur-md transition-colors hover:border-primary hover:bg-primary hover:text-white";

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="brands"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        className="relative overflow-hidden border-y border-border bg-bg py-20"
      >
        <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-[44rem] max-w-full -translate-x-1/2 rounded-full blur-[130px]"
          animate={{ backgroundColor: glowOf(active.color), opacity: 0.3 }}
          transition={{ duration: 0.9 }}
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-44 flex select-none justify-center overflow-hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active.name}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5, ease }}
              className="whitespace-nowrap font-heading text-[12vw] font-extrabold uppercase leading-none text-transparent lg:text-[10rem]"
              style={{ WebkitTextStroke: "1px var(--color-border)" }}
            >
              {active.name}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="mb-12 text-center font-heading text-3xl font-bold sm:text-4xl"
          >
            {t("home.brands.title", {
              defaultValue: "Top brands, all in one place",
            })}
          </motion.h2>

          <div className="relative">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t("home.reviews.prev", { defaultValue: "Previous" })}
              className={`${arrow} left-0`}
            >
              <FiArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t("home.reviews.next", { defaultValue: "Next" })}
              className={`${arrow} right-0`}
            >
              <FiArrowRight />
            </button>

            <motion.div
              ref={boxRef}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.1}
              dragSnapToOrigin
              onDragStart={() => setPaused(true)}
              onDragEnd={(_, info) => {
                setPaused(false);
                if (info.offset.x < -50) go(index + 1);
                else if (info.offset.x > 50) go(index - 1);
              }}
              style={{ height: stageH }}
              className="relative touch-pan-y overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
            >
              {brands.map((b, i) => {
                let d = i - index;
                if (d > n / 2) d -= n;
                if (d < -n / 2) d += n;
                const abs = Math.abs(d);
                const on = d === 0;
                const Icon = b.icon;
                const icon = Math.round(tile * ratio[b.size]);

                return (
                  <motion.div
                    key={b.name}
                    initial={false}
                    animate={{
                      x: d * itemW + Math.sign(d) * (on ? 0 : tile * 0.12),
                      scale: on ? 1.25 : 1 - abs * 0.1,
                      opacity: abs > 3 ? 0 : on ? 1 : Math.max(0.15, 0.6 - abs * 0.15),
                    }}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}
                    style={{
                      width: tile,
                      height: tile,
                      marginLeft: -tile / 2,
                      top: pad,
                      zIndex: 10 - abs,
                      pointerEvents: abs > 3 ? "none" : "auto",
                    }}
                    className="absolute left-1/2"
                  >
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={b.name}
                      tabIndex={abs > 3 ? -1 : 0}
                      className="relative block h-full w-full rounded-3xl"
                    >
                      {on && (
                        <span className="absolute -inset-[2px] overflow-hidden rounded-[26px]">
                          <motion.span
                            className="absolute inset-[-50%]"
                            style={{
                              background:
                                "conic-gradient(from 0deg, var(--color-primary), var(--color-glow), var(--color-accent), var(--color-primary))",
                            }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                          />
                        </span>
                      )}
                      <span
                        className={`relative flex h-full w-full items-center justify-center rounded-3xl border transition-colors duration-500 ${
                          on
                            ? "border-transparent bg-surface"
                            : "border-border bg-surface/70 hover:border-primary"
                        }`}
                      >
                        <Icon
                          style={{
                            width: icon,
                            height: icon,
                            color: on ? b.color : undefined,
                          }}
                          className={`shrink-0 transition-colors duration-500 ${
                            on ? "" : "text-text/70"
                          }`}
                        />
                      </span>
                    </button>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          <div className="relative z-10 mt-8 text-center">
            <p className="text-xs font-semibold tabular-nums tracking-widest text-muted">
              {String(index + 1).padStart(2, "0")} / {n}
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease }}
              >
                <h3 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
                  {active.name}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-muted">
                  {t(`home.brands.tags.${slug}`, { defaultValue: active.tag })}
                </p>
                <Link
                  to={`/shop?brand=${slug}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-bg transition hover:brightness-110"
                >
                  {t("home.brands.shop", {
                    name: active.name,
                    defaultValue: "Shop {{name}}",
                  })}
                  <FiArrowUpRight />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}