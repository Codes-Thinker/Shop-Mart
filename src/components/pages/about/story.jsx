import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import SectionTitle from "../../common/sectiontitle";

const MILESTONES = [
  { id: "m1", year: "2019" },
  { id: "m2", year: "2021" },
  { id: "m3", year: "2023" },
  { id: "m4", year: "2026" },
];

const ease = [0.22, 1, 0.36, 1];
const HOLD = 3500;

const pointAt = (verts, cum, d) => {
  let i = 1;
  while (i < cum.length - 1 && cum[i] < d) i += 1;
  const a = verts[i - 1];
  const b = verts[i];
  const seg = cum[i] - cum[i - 1] || 1;
  const k = Math.min(1, Math.max(0, (d - cum[i - 1]) / seg));
  return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k];
};

function Chip({ id, year, index, on, side, setRef }) {
  const { t } = useTranslation();

  const pin = `pointer-events-none absolute inset-y-5 w-2.5 transition-colors duration-700 [background-image:repeating-linear-gradient(to_bottom,currentColor_0_5px,transparent_5px_12px)] ${
    on ? "text-accent" : "text-border group-hover:text-primary"
  }`;

  return (
    <motion.div
      ref={setRef}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease }}
      className={`relative z-10 w-full lg:w-[46%] ${
        side === "right" ? "lg:self-end" : "lg:self-start"
      } ${index > 0 ? "lg:-mt-12" : ""}`}
    >
      <div
        className={`group relative rounded-3xl border bg-surface p-5 transition-[border-color,box-shadow] duration-700 sm:p-6 ${
          on
            ? "border-accent/50 shadow-[0_0_48px_-18px_var(--color-accent)]"
            : "border-border"
        }`}
      >
        <span aria-hidden className={`${pin} -left-2.5 rounded-l-sm`} />
        <span aria-hidden className={`${pin} -right-2.5 rounded-r-sm`} />

        <div className="flex items-center justify-between">
          <span
            aria-hidden
            className="text-xs font-bold tracking-[0.3em] text-muted"
          >
            U{index + 1}
          </span>
          <span aria-hidden className="relative flex h-3 w-3">
            {on && (
              <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60" />
            )}
            <span
              className={`relative h-3 w-3 rounded-full transition-all duration-500 ${
                on
                  ? "bg-accent shadow-[0_0_14px_var(--color-accent)]"
                  : "bg-border"
              }`}
            />
          </span>
        </div>

        <div className="relative mt-3 select-none leading-none">
          <span
            aria-hidden
            className="block font-heading text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl"
            style={{
              WebkitTextStroke:
                "1.5px color-mix(in srgb, var(--color-muted) 55%, transparent)",
            }}
          >
            {year}
          </span>
          <motion.span
            aria-hidden
            initial={false}
            animate={{
              clipPath: on ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
            }}
            transition={{ duration: 0.9, ease }}
            className="absolute inset-0 block bg-linear-to-r from-primary via-glow to-accent bg-clip-text font-heading text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl"
          >
            {year}
          </motion.span>
          <span className="sr-only">{year}</span>
        </div>

        <h3 className="mt-3 font-heading text-xl font-bold">
          {t(`aboutPage.story.${id}.title`)}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t(`aboutPage.story.${id}.text`)}
        </p>
      </div>
    </motion.div>
  );
}

export default function Story() {
  const { t, i18n } = useTranslation();
  const calm = useReducedMotion();
  const boxRef = useRef(null);
  const chipRefs = useRef([]);
  const clock = useRef(0);
  const [route, setRoute] = useState(null);
  const [lit, setLit] = useState(0);
  const [padsLit, setPadsLit] = useState(0);
  const inView = useInView(boxRef, { amount: 0.1 });

  const progress = useMotionValue(calm ? 1 : 0);
  const hx = useMotionValue(0);
  const hy = useMotionValue(0);
  const headOp = useMotionValue(1);

  useEffect(() => {
    if (calm) progress.set(1);
  }, [calm, progress]);

  const measure = useCallback(() => {
    const box = boxRef.current;
    const els = chipRefs.current;
    if (!box || els.length < MILESTONES.length || els.some((el) => !el)) return;

    const H = box.offsetHeight;
    const W = box.offsetWidth;
    const cs = els.map((el) => ({
      x: el.offsetLeft + el.offsetWidth / 2,
      y: el.offsetTop + el.offsetHeight / 2,
      h: el.offsetHeight,
    }));

    const verts = [{ x: cs[0].x, y: 0, kind: "start" }];
    const chipIdx = [];
    cs.forEach((c, i) => {
      if (i > 0 && Math.abs(cs[i - 1].x - c.x) > 8) {
        verts.push({ x: c.x, y: cs[i - 1].y, kind: "elbow" });
      }
      chipIdx.push(verts.length);
      verts.push({ x: c.x, y: c.y, kind: "chip" });
    });
    verts.push({ x: cs[cs.length - 1].x, y: H, kind: "end" });

    const cum = [0];
    for (let i = 1; i < verts.length; i += 1) {
      cum.push(
        cum[i - 1] +
          Math.abs(verts[i].x - verts[i - 1].x) +
          Math.abs(verts[i].y - verts[i - 1].y)
      );
    }
    const total = cum[cum.length - 1] || 1;

    setRoute({
      W,
      H,
      verts,
      cum,
      total,
      d: verts.map((v, i) => `${i ? "L" : "M"}${v.x} ${v.y}`).join(" "),
      chipAt: cs.map((c, i) => Math.max(0, (cum[chipIdx[i]] - c.h / 2) / total)),
      pads: verts
        .map((v, i) =>
          v.kind === "elbow" ? { x: v.x, y: v.y, at: cum[i] / total } : null
        )
        .filter(Boolean),
      travel: Math.min(15000, Math.max(4500, total / 0.3)),
    });
  }, []);

  useEffect(() => {
    measure();
    const box = boxRef.current;
    const ro = new ResizeObserver(measure);
    if (box) ro.observe(box);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure, i18n.language]);

  useAnimationFrame((_, delta) => {
    if (!route || calm || !inView || document.hidden) return;
    clock.current += Math.min(delta, 64);
    const cycle = route.travel + HOLD;
    const p = Math.min(1, (clock.current % cycle) / route.travel);

    progress.set(p);
    const pt = pointAt(route.verts, route.cum, p * route.total);
    hx.set(pt[0]);
    hy.set(pt[1]);
    headOp.set(p >= 1 ? 0 : 1);

    let c = 0;
    route.chipAt.forEach((f, i) => {
      if (p >= f) c = i + 1;
    });
    let e = 0;
    route.pads.forEach((pd) => {
      if (p >= pd.at) e += 1;
    });
    setLit(c);
    setPadsLit(e);
  });

  const litNow = calm ? MILESTONES.length : lit;
  const padsNow = calm ? route?.pads.length ?? 0 : padsLit;

  return (
    <section className="relative overflow-hidden border-t border-border bg-bg py-10 sm:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-primary/20 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-glow/15 blur-[140px]"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <SectionTitle
            align="center"
            className="mb-8"
            eyebrow={t("aboutPage.story.eyebrow")}
            title={t("aboutPage.story.title")}
            text={t("aboutPage.story.text")}
          />
          <div className="inline-flex items-center gap-4 rounded-3xl border border-border bg-surface p-5 text-left">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <motion.span
                aria-hidden
                animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-2xl bg-accent"
              />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-accent font-heading text-lg font-extrabold text-bg">
                19
              </span>
            </div>
            <div>
              <p className="font-semibold">{t("aboutPage.story.since")}</p>
              <p className="text-sm text-muted">{t("aboutPage.story.sinceSub")}</p>
            </div>
          </div>
        </div>

        <div
          ref={boxRef}
          className="relative mt-10 flex flex-col gap-8 pb-10 pt-10 lg:gap-6"
        >
          {route && (
            <svg
              aria-hidden
              width={route.W}
              height={route.H}
              className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
            >
              <defs>
                <linearGradient
                  id="story-trail"
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2={route.H}
                >
                  <stop offset="0%" style={{ stopColor: "var(--color-primary)" }} />
                  <stop offset="55%" style={{ stopColor: "var(--color-glow)" }} />
                  <stop offset="100%" style={{ stopColor: "var(--color-accent)" }} />
                </linearGradient>
              </defs>

              <path
                d={route.d}
                fill="none"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="stroke-border"
              />
              <motion.path
                d={route.d}
                fill="none"
                stroke="url(#story-trail)"
                strokeWidth="10"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity="0.35"
                className="blur-[3px]"
                style={{ pathLength: progress }}
              />
              <motion.path
                d={route.d}
                fill="none"
                stroke="url(#story-trail)"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ pathLength: progress }}
              />

              <circle
                cx={route.verts[0].x}
                cy={route.verts[0].y}
                r="6"
                strokeWidth="2"
                className="fill-bg stroke-accent"
              />
              <circle
                cx={route.verts[route.verts.length - 1].x}
                cy={route.verts[route.verts.length - 1].y}
                r="6"
                strokeWidth="2"
                className={`fill-bg transition-colors duration-500 ${
                  litNow === MILESTONES.length ? "stroke-accent" : "stroke-border"
                }`}
              />

              {route.pads.map((pd, i) => (
                <g key={i}>
                  <circle
                    cx={pd.x}
                    cy={pd.y}
                    r="9"
                    strokeWidth="2"
                    className={`fill-bg transition-colors duration-500 ${
                      padsNow > i ? "stroke-accent" : "stroke-border"
                    }`}
                  />
                  <circle
                    cx={pd.x}
                    cy={pd.y}
                    r="3.5"
                    className={`transition-colors duration-500 ${
                      padsNow > i ? "fill-accent" : "fill-border"
                    }`}
                  />
                </g>
              ))}

              {!calm && (
                <>
                  <motion.circle
                    cx={hx}
                    cy={hy}
                    r="16"
                    opacity={headOp}
                    className="fill-accent/20"
                  />
                  <motion.circle
                    cx={hx}
                    cy={hy}
                    r="5"
                    opacity={headOp}
                    className="fill-accent"
                  />
                </>
              )}
            </svg>
          )}

          {MILESTONES.map(({ id, year }, i) => (
            <Chip
              key={id}
              id={id}
              year={year}
              index={i}
              on={litNow > i}
              side={i % 2 ? "right" : "left"}
              setRef={(el) => {
                chipRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}