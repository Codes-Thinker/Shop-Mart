import { motion, MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiCheck, FiCheckCircle } from "react-icons/fi";
import {
  SiApple,
  SiGoogle,
  SiHp,
  SiPlaystation,
  SiRazer,
  SiXiaomi,
} from "react-icons/si";

const ease = [0.22, 1, 0.36, 1];

/* ---------- 1. Delivery: a dot travelling along a route ---------- */
const P0 = [30, 120];
const P1 = [150, 0];
const P2 = [270, 50];
const route = Array.from({ length: 11 }, (_, i) => {
  const t = i / 10;
  const u = 1 - t;
  return [
    u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0],
    u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1],
  ];
});
const routeX = route.map((p) => p[0]);
const routeY = route.map((p) => p[1]);

function DeliveryArt() {
  const { t } = useTranslation();

  return (
    <div className="relative h-full">
      <svg viewBox="0 0 300 160" className="h-full w-full">
        <path
          d="M30 120 Q150 0 270 50"
          fill="none"
          strokeWidth="2"
          strokeDasharray="4 6"
          className="stroke-border"
        />
        <motion.path
          d="M30 120 Q150 0 270 50"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-accent"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{
            duration: 3.6,
            times: [0, 0.8, 1],
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <circle cx="30" cy="120" r="7" className="fill-primary" />
        <circle cx="270" cy="50" r="11" className="fill-accent/25" />
        <circle cx="270" cy="50" r="4" className="fill-accent" />
        <motion.circle
          r="6"
          className="fill-accent"
          animate={{ cx: routeX, cy: routeY }}
          transition={{
            duration: 2.9,
            ease: "linear",
            repeat: Infinity,
            repeatDelay: 0.7,
          }}
        />
      </svg>
      <span className="absolute right-0 top-0 rounded-full border border-border bg-bg/60 px-3 py-1 text-xs font-semibold text-accent">
        {t("home.why.deliveryChip", { defaultValue: "2 days" })}
      </span>
    </div>
  );
}

/* ---------- 2. Support: a chat playing on a loop ---------- */
const loop = 7;

function Pop({ at, className, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0, 1, 1, 0], y: [10, 10, 0, 0, 0] }}
      transition={{
        duration: loop,
        times: [0, at, at + 0.05, 0.9, 1],
        repeat: Infinity,
        ease: "easeOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SupportArt() {
  const { t } = useTranslation();

  return (
    <div className="relative h-full">
      <span className="absolute left-0 top-0 inline-flex items-center gap-2 text-[11px] font-semibold text-muted">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        {t("home.why.online", { defaultValue: "Support online" })}
      </span>

      <Pop
        at={0.1}
        className="absolute right-0 top-8 rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm text-white"
      >
        {t("home.why.chatQ", { defaultValue: "Where's my order?" })}
      </Pop>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
        transition={{
          duration: loop,
          times: [0, 0.3, 0.33, 0.46, 0.48, 1],
          repeat: Infinity,
        }}
        className="absolute left-0 top-[92px] flex gap-1 rounded-2xl rounded-bl-sm border border-border bg-surface px-4 py-3"
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 0.7,
              delay: i * 0.15,
              repeat: Infinity,
            }}
            className="h-1.5 w-1.5 rounded-full bg-muted"
          />
        ))}
      </motion.div>

      <Pop
        at={0.48}
        className="absolute left-0 top-[92px] max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-surface px-4 py-2 text-sm"
      >
        {t("home.why.chatA", { defaultValue: "Out for delivery, arrives today." })}
      </Pop>
    </div>
  );
}

/* ---------- 3. Payment: floating card with a light sweep ---------- */
function PaymentArt() {
  const { t } = useTranslation();

  return (
    <div className="relative mx-auto flex h-full w-full max-w-[260px] items-center justify-center">
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [-4, -2, -4] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-32 w-52 overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-primary via-primary/70 to-glow/60 p-4 shadow-2xl shadow-primary/30"
      >
        <div className="h-7 w-10 rounded-md bg-white/25" />
        <p className="mt-6 font-heading text-lg tracking-widest text-white/90">
          •••• 4242
        </p>
        <p className="mt-1 text-[10px] uppercase tracking-wider text-white/60">
          {t("home.why.encrypted", { defaultValue: "Encrypted" })}
        </p>
        <motion.span
          aria-hidden
          className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-sm"
          animate={{ x: ["0%", "500%"] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatDelay: 2.5,
            ease: "easeInOut",
          }}
        />
      </motion.div>

      <div className="absolute bottom-2 right-4 flex h-10 w-10 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-accent"
          animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-accent text-bg">
          <FiCheck />
        </span>
      </div>
    </div>
  );
}

/* ---------- 4. Genuine: a hub linked to brand logos ---------- */
const CX = 100;
const CY = 88;
const R = 64;
const nodes = [SiApple, SiGoogle, SiXiaomi, SiPlaystation, SiRazer, SiHp].map(
  (Icon, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return { Icon, x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
  }
);

function GenuineArt() {
  return (
    <div className="relative mx-auto h-[176px] w-[200px]">
      <svg viewBox="0 0 200 176" className="absolute inset-0 h-full w-full">
        {nodes.map((n, i) => (
          <g key={i}>
            <line
              x1={CX}
              y1={CY}
              x2={n.x}
              y2={n.y}
              strokeWidth="1"
              className="stroke-border"
            />
            <motion.circle
              r="2.5"
              className="fill-accent"
              animate={{
                cx: [CX, n.x],
                cy: [CY, n.y],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 2.4,
                delay: i * 0.4,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          </g>
        ))}
      </svg>

      {nodes.map(({ Icon, x, y }, i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -3, 0] }}
          transition={{
            duration: 3 + i * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ left: x - 16, top: y - 16 }}
          className="absolute flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text/80"
        >
          <Icon size={14} />
        </motion.span>
      ))}

      <div
        style={{ left: CX - 28, top: CY - 28 }}
        className="absolute flex h-14 w-14 items-center justify-center"
      >
        <motion.span
          className="absolute inset-0 rounded-2xl border border-primary"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-glow text-2xl text-white">
          <FiCheckCircle />
        </span>
      </div>
    </div>
  );
}

/* ---------- 5. Returns: steps appearing like a staircase ---------- */
const steps = [
  { key: "request", text: "Request return", left: "3%", top: 6 },
  { key: "pickup", text: "Free pickup", left: "20%", top: 46 },
  { key: "checked", text: "Item checked", left: "37%", top: 86 },
  { key: "refund", text: "Refund sent", left: "54%", top: 126, last: true },
];

function ReturnsArt() {
  const { t } = useTranslation();

  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, var(--color-border) 0 1px, transparent 1px 12.5%)",
        }}
      />
      {steps.map((s, i) => {
        const at = 0.1 + i * 0.16;

        return (
          <motion.div
            key={s.key}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 1, 0], x: [-12, -12, 0, 0, 0] }}
            transition={{
              duration: 7,
              times: [0, at, at + 0.06, 0.88, 1],
              repeat: Infinity,
              ease: "easeOut",
            }}
            style={{ left: s.left, top: s.top }}
            className={`absolute whitespace-nowrap rounded-lg border bg-surface px-3 py-1.5 text-xs font-semibold ${
              s.last
                ? "border-accent/60 text-accent"
                : "border-border text-text"
            }`}
          >
            <span
              className={`mr-2 inline-block h-2.5 w-0.5 rounded-full align-middle ${
                s.last ? "bg-accent" : "bg-primary"
              }`}
            />
            {t(`home.why.steps.${s.key}`, { defaultValue: s.text })}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------- layout ---------- */
function Block({ art, title, text, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay, duration: 0.6, ease }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-linear-to-b from-surface/70 to-bg p-6 transition-colors duration-300 hover:border-primary/60 ${className}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-primary/10 blur-3xl" />
      <div className="relative mb-6 h-44">{art}</div>
      <h3 className="relative font-heading text-xl font-bold">{title}</h3>
      <p className="relative mt-2 max-w-md text-sm leading-relaxed text-muted">
        {text}
      </p>
    </motion.div>
  );
}

export default function Why() {
  const { t } = useTranslation();

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="why"
        className="relative overflow-hidden border-t border-border bg-surface/40 py-10 sm:py-20"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[50rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto mb-8 sm:mb-12 max-w-xl text-center"
          >
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              {t("home.why.title", { defaultValue: "Why shop with us" })}
            </h2>
            <p className="mt-4 text-muted">
              {t("home.why.subtitle", {
                defaultValue: "Everything you need to buy with confidence.",
              })}
            </p>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
            <Block
              art={<DeliveryArt />}
              title={t("home.why.delivery.title", { defaultValue: "Free delivery" })}
              text={t("home.why.delivery.text", {
                defaultValue: "Free on orders over $50, at your door in 2 days.",
              })}
            />
            <Block
              art={<SupportArt />}
              title={t("home.why.support.title", { defaultValue: "Human support" })}
              text={t("home.why.support.text", {
                defaultValue: "Real people who reply within one working day.",
              })}
              delay={0.1}
            />
            <Block
              art={<PaymentArt />}
              title={t("home.why.payment.title", { defaultValue: "Secure payment" })}
              text={t("home.why.payment.text", {
                defaultValue: "Encrypted checkout with every major card.",
              })}
              delay={0.2}
            />
            <Block
              art={<GenuineArt />}
              title={t("home.why.genuine.title", { defaultValue: "100% genuine" })}
              text={t("home.why.genuine.text", {
                defaultValue:
                  "Original products from the brands you trust, with warranty.",
              })}
            />
            <Block
              className="md:col-span-2"
              art={<ReturnsArt />}
              title={t("home.why.returns.title", { defaultValue: "30-day returns" })}
              text={t("home.why.returns.text", {
                defaultValue:
                  "Changed your mind? Send it back within 30 days, no questions asked.",
              })}
              delay={0.1}
            />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}