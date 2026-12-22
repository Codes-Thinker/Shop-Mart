import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowRight,
  FiPlus,
  FiThumbsDown,
  FiThumbsUp,
} from "react-icons/fi";
import SectionTitle from "../../common/sectiontitle";

const IDS = ["q1", "q2", "q3", "q4", "q5"];
const SECONDS = 7;
const ease = [0.22, 1, 0.36, 1];

function Item({ id, index, isOpen, onToggle, auto, paused, onDone }) {
  const { t } = useTranslation();
  const [vote, setVote] = useState(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const spot = useMotionTemplate`radial-gradient(280px circle at ${mx}px ${my}px, rgba(139,92,246,0.2), transparent 70%)`;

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

  const voteClass = (active) =>
    `flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-base transition ${
      active
        ? "border-accent bg-accent text-bg"
        : "border-border text-muted hover:border-accent hover:text-accent"
    }`;

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: index * 0.08, duration: 0.6, ease }}
      className={`group relative overflow-hidden rounded-3xl border transition-all duration-500 ${
        isOpen
          ? "border-accent/50 bg-surface shadow-[0_0_50px_-18px_var(--color-accent)]"
          : "border-border bg-surface/60 hover:border-primary/60"
      }`}
    >
      <motion.span
        aria-hidden
        style={{ background: spot }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {isOpen && auto && (
        <motion.span
          key={`${id}-${paused}`}
          aria-hidden
          initial={{ scaleX: 0 }}
          animate={{ scaleX: paused ? 0 : 1 }}
          transition={{ duration: paused ? 0 : SECONDS, ease: "linear" }}
          onAnimationComplete={() => {
            if (!paused) onDone();
          }}
          className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent"
        />
      )}

      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="relative flex w-full items-center gap-4 p-5 text-start sm:gap-6 sm:p-6"
      >
        <span
          style={
            isOpen
              ? undefined
              : { WebkitTextStroke: "1px var(--color-muted)" }
          }
          className={`w-12 shrink-0 font-heading text-3xl font-extrabold transition-colors duration-500 sm:w-16 sm:text-4xl ${
            isOpen ? "text-accent" : "text-transparent"
          }`}
        >
          0{index + 1}
        </span>
        <span className="flex-1 font-heading text-base font-bold sm:text-lg">
          {t(`aboutPage.faq.${id}.q`)}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 135 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
            isOpen ? "bg-accent text-bg" : "bg-surface-2 text-muted group-hover:text-text"
          }`}
        >
          <FiPlus />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="relative overflow-hidden"
          >
            <div className="flex gap-4 px-5 pb-6 sm:gap-6 sm:px-6">
              <span className="w-12 shrink-0 sm:w-16" />
              <div>
                <motion.p
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="max-w-xl border-s-2 border-accent/60 ps-4 text-sm leading-relaxed text-muted"
                >
                  {t(`aboutPage.faq.${id}.a`)}
                </motion.p>

                <div className="mt-5 flex items-center gap-3 text-sm text-muted">
                  <span>
                    {vote
                      ? t("aboutPage.faq.thanks", { defaultValue: "Thanks for the feedback!" })
                      : t("aboutPage.faq.helpful", { defaultValue: "Was this helpful?" })}
                  </span>
                  <button
                    type="button"
                    aria-label={t("aboutPage.faq.yes", { defaultValue: "Yes" })}
                    onClick={() => setVote("up")}
                    className={voteClass(vote === "up")}
                  >
                    <FiThumbsUp />
                  </button>
                  <button
                    type="button"
                    aria-label={t("aboutPage.faq.no", { defaultValue: "No" })}
                    onClick={() => setVote("down")}
                    className={voteClass(vote === "down")}
                  >
                    <FiThumbsDown />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Faq() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [open, setOpen] = useState("q1");
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState(false);

  const auto = !manual && !calm;
  const paused = hover || !inView;
  const current = Math.max(0, IDS.indexOf(open));

  const next = () => setOpen(IDS[(current + 1) % IDS.length]);

  const toggle = (id) => {
    setManual(true);
    setOpen(open === id ? null : id);
  };

  return (
    <section ref={ref} className="relative overflow-hidden">
      <motion.span
        aria-hidden
        animate={calm ? undefined : { y: [0, -24, 0], rotate: [-6, 6, -6] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -start-10 top-1/3 select-none font-heading text-[22rem] font-extrabold leading-none text-text/[0.04]"
      >
        ?
      </motion.span>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-24 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionTitle
              align="left"
              className="mb-0"
              eyebrow={t("aboutPage.faq.eyebrow")}
              title={t("aboutPage.faq.title")}
              text={t("aboutPage.faq.text")}
            />

            <div className="mt-8 flex items-center gap-4">
              <div className="relative h-16 overflow-hidden font-heading text-6xl font-extrabold leading-none">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={current}
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.35, ease }}
                    className="block bg-linear-to-r from-primary via-glow to-accent bg-clip-text pb-1 text-transparent"
                  >
                    0{current + 1}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="font-heading text-2xl font-bold text-muted">
                / 0{IDS.length}
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease }}
              className="relative mt-8 max-w-md overflow-hidden rounded-3xl border border-border bg-surface/70 p-6 backdrop-blur-md"
            >
              <div className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full bg-primary/30 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <div className="flex -space-x-3">
                  {["A", "M", "S"].map((letter, i) => (
                    <motion.span
                      key={letter}
                      animate={calm ? undefined : { y: [0, -4, 0] }}
                      transition={{
                        duration: 3,
                        delay: i * 0.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-surface bg-linear-to-br from-primary to-glow text-sm font-bold text-white"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  {t("home.why.online", { defaultValue: "Support online" })}
                </span>
              </div>
              <h3 className="relative mt-4 font-heading text-xl font-bold">
                {t("aboutPage.faq.stillTitle", { defaultValue: "Still have questions?" })}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted">
                {t("aboutPage.faq.stillText", {
                  defaultValue: "Our team replies fast, every day of the week.",
                })}
              </p>
              <Link
                to="/contact"
                className="group/cta relative mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition hover:brightness-110"
              >
                {t("aboutPage.faq.stillCta", { defaultValue: "Contact us" })}
                <FiArrowRight className="transition-transform group-hover/cta:translate-x-1" />
              </Link>
            </motion.div>
          </div>

          <div
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className="space-y-3"
          >
            {IDS.map((id, i) => (
              <Item
                key={id}
                id={id}
                index={i}
                isOpen={open === id}
                onToggle={() => toggle(id)}
                auto={auto}
                paused={paused}
                onDone={next}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}