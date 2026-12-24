import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../context/authcontext";
import Logo from "../common/logo";

const ease = [0.22, 1, 0.36, 1];
const SLIDE_MS = 6500;
const PERKS = ["perk1", "perk2", "perk3"];
const STRENGTH_COLORS = [
  "bg-red-400",
  "bg-orange-400",
  "bg-yellow-400",
  "bg-accent",
];

const photo = (name) => `/images/auth/${name}.jpg`;

const TINT = "#3a2a9c";
const GLOW = "124, 92, 255";

const SLIDES = [
  { id: "sound", img: photo("sound") },
  { id: "phone", img: photo("phone") },
  { id: "laptop", img: photo("laptop") },
  { id: "gaming", img: photo("gaming") },
  { id: "watch", img: photo("watch") },
];

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
};
const slide = {
  enter: (d) => ({ opacity: 0, x: d * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (d) => ({ opacity: 0, x: d * -48 }),
};

const validate = (mode, f) => {
  const e = {};
  if (mode === "register" && !f.name.trim()) e.name = "required";
  if (!f.email.trim()) e.email = "required";
  else if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "invalidEmail";
  if (!f.password) e.password = "required";
  else if (mode === "register" && f.password.length < 8) e.password = "shortPassword";
  if (mode === "register" && f.confirm !== f.password) e.confirm = "mismatch";
  return e;
};

const strengthOf = (pw) => {
  if (!pw) return 0;
  const score = [
    pw.length >= 8,
    /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    /\d/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ].filter(Boolean).length;
  return Math.max(1, score);
};

/* ---------- background slideshow ---------- */

function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 16 }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -260 - (i % 4) * 60, opacity: [0, 0.7, 0] }}
          transition={{
            duration: 7 + (i % 5),
            repeat: Infinity,
            delay: (i * 0.9) % 7,
            ease: "easeOut",
          }}
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${55 + ((i * 23) % 45)}%`,
            width: 3 + (i % 3),
            height: 3 + (i % 3),
          }}
          className="absolute rounded-full bg-accent/70 blur-[1px]"
        />
      ))}
    </div>
  );
}

function Backdrop({ index, mx, my, calm }) {
  const x = useTransform(mx, [-1, 1], [20, -20]);
  const y = useTransform(my, [-1, 1], [14, -14]);

  return (
    <div aria-hidden className="absolute inset-0 isolate overflow-hidden bg-bg">
      <motion.div style={calm ? undefined : { x, y }} className="absolute -inset-10">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
            className="absolute inset-0 overflow-hidden"
          >
            <motion.img
              src={SLIDES[index].img}
              alt=""
              initial={{ scale: calm ? 1.05 : 1.2 }}
              animate={{ scale: 1.05 }}
              transition={{ duration: 9, ease: "linear" }}
              onError={(e) => (e.target.style.display = "none")}
              className="h-full w-full object-cover grayscale contrast-125 brightness-[.6]"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div
        className="absolute inset-0"
        style={{ background: TINT, mixBlendMode: "color", opacity: 0.85 }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/55 to-bg/75" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/80" />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 85% 12%, rgba(${GLOW}, 0.24), transparent 55%), radial-gradient(ellipse at 10% 95%, rgba(${GLOW}, 0.14), transparent 55%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 30% 50%, black, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 30% 50%, black, transparent 75%)",
        }}
      />
      {!calm && <Particles />}
    </div>
  );
}

/* ---------- left caption + slider controls ---------- */

function Caption({ index, setIndex }) {
  const { t } = useTranslation();
  const id = SLIDES[index].id;
  const words = t(`auth.slides.${id}.title`).split(" ");
  const go = (n) => setIndex((n + SLIDES.length) % SLIDES.length);
  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-bg/40 backdrop-blur transition-all hover:border-accent hover:text-accent";

  return (
    <div className="relative z-10 hidden min-h-screen flex-col justify-between py-8 sm:py-12 pr-6 lg:flex xl:pr-16">
      <Logo />

      <div>
        <AnimatePresence mode="wait">
          <motion.div
            key={id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            <motion.span
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease }}
              style={{ WebkitTextStroke: "1px var(--color-accent)" }}
              className="block font-heading text-8xl font-extrabold leading-none text-transparent"
            >
              {String(index + 1).padStart(2, "0")}
            </motion.span>

            <h2 className="mt-4 max-w-xl font-heading text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
              {words.map((word, i) => (
                <span
                  key={i}
                  className="mr-3 inline-block overflow-hidden pb-1 align-bottom"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.1 + i * 0.1, duration: 0.7, ease }}
                    className={`inline-block ${i === words.length - 1 ? "text-accent" : ""
                      }`}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.6, ease }}
              className="mt-4 max-w-md text-lg text-text/70"
            >
              {t(`auth.slides.${id}.text`)}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        <ul className="mt-8 flex flex-wrap gap-3">
          {PERKS.map((perk, i) => (
            <motion.li
              key={perk}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1, duration: 0.5, ease }}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-bg/40 px-4 py-2 text-sm backdrop-blur"
            >
              <FiCheck className="text-accent" />
              {t(`auth.${perk}`)}
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex max-w-sm flex-1 gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}`}
              className="group h-5 flex-1 py-2"
            >
              <span className="block h-1 overflow-hidden rounded-full bg-white/20 transition-all group-hover:bg-white/35">
                {i < index && <span className="block h-full w-full bg-accent" />}
                {i === index && (
                  <motion.span
                    key={index}
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
                    className="block h-full bg-accent"
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={t("auth.prev")}
            className={arrow}
          >
            <FiChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={t("auth.next")}
            className={arrow}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- form pieces ---------- */

function Field({ label, icon, error, right, children }) {
  const { t } = useTranslation();
  return (
    <motion.label variants={item} className="block">
      <span className="mb-2 block text-sm font-medium text-text/60">{label}</span>
      <div
        className={`group flex items-center gap-3 rounded-2xl border bg-white/5 px-4 transition-all focus-within:border-accent focus-within:bg-white/[0.08] focus-within:ring-4 focus-within:ring-accent/15 ${error ? "border-red-400" : "border-white/10"
          }`}
      >
        <span className="text-muted transition-all group-focus-within:scale-110 group-focus-within:text-accent">
          {icon}
        </span>
        {children}
        {right}
      </div>
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1 block text-sm text-red-400"
          >
            {t(`auth.${error}`)}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.label>
  );
}

function Strength({ password }) {
  const { t } = useTranslation();
  const score = strengthOf(password);

  return (
    <AnimatePresence>
      {score > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-3 pt-1">
            <div className="flex flex-1 gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
                >
                  <motion.div
                    animate={{ width: i < score ? "100%" : "0%" }}
                    transition={{ duration: 0.35, ease }}
                    className={`h-full ${STRENGTH_COLORS[score - 1]}`}
                  />
                </div>
              ))}
            </div>
            <span className="w-14 text-right text-xs text-muted">
              {t(`auth.strength${score}`)}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Burst() {
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {Array.from({ length: 14 }).map((_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const dist = 70 + (i % 3) * 25;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className={`absolute h-2 w-2 rounded-full ${i % 2 ? "bg-accent" : "bg-white"
              }`}
          />
        );
      })}
    </span>
  );
}

function Form({ mode, onLeave }) {
  const { t } = useTranslation();
  const { login, register, signIn } = useAuth();
  // const { login, register } = useAuth();
  const controls = useAnimationControls();
  const timers = useRef([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState("idle");
  const isRegister = mode === "register";

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const shake = () =>
    controls.start({
      x: [0, -10, 10, -8, 8, -4, 0],
      transition: { duration: 0.45 },
    });

  const finish = (auth) => {
    const key = isRegister ? "auth.created" : "auth.welcome";
    toast.success(t(key, { name: auth.user.name }));
    signIn(auth);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;

    const found = validate(mode, form);
    setErrors(found);
    if (Object.keys(found).length) {
      shake();
      return;
    }

    setStatus("busy");
    const email = form.email.trim();

    try {
      const auth = isRegister
        ? await register(form.name.trim(), email, form.password)
        : await login(email, form.password);

      setStatus("done");
      timers.current.push(
        setTimeout(() => {
          onLeave();
          timers.current.push(setTimeout(() => finish(auth), 600));
        }, 900)
      );
    } catch (error) {
      setStatus("idle");
      toast.error(error.message);
      shake();
    }
  };

  const input =
    "w-full min-w-0 bg-transparent py-3.5 outline-none placeholder:text-muted/50";

  return (
    <motion.form onSubmit={submit} noValidate animate={controls}>
      <motion.div
        variants={list}
        initial="hidden"
        animate="show"
        className="space-y-5"
      >
        {isRegister && (
          <Field label={t("auth.name")} icon={<FiUser />} error={errors.name}>
            <input
              value={form.name}
              onChange={set("name")}
              autoComplete="name"
              className={input}
            />
          </Field>
        )}

        <Field label={t("auth.email")} icon={<FiMail />} error={errors.email}>
          <input
            value={form.email}
            onChange={set("email")}
            type="email"
            autoComplete="email"
            className={input}
          />
        </Field>

        <div className="space-y-2">
          <Field
            label={t("auth.password")}
            icon={<FiLock />}
            error={errors.password}
            right={
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? t("auth.hidePw") : t("auth.showPw")}
                className="-m-2 p-2 text-muted transition-colors hover:text-accent"
              >
                {show ? <FiEyeOff /> : <FiEye />}
              </button>
            }
          >
            <input
              value={form.password}
              onChange={set("password")}
              type={show ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={input}
            />
          </Field>
          {isRegister && <Strength password={form.password} />}
        </div>

        {isRegister && (
          <Field
            label={t("auth.confirm")}
            icon={<FiLock />}
            error={errors.confirm}
          >
            <input
              value={form.confirm}
              onChange={set("confirm")}
              type={show ? "text" : "password"}
              autoComplete="new-password"
              className={input}
            />
          </Field>
        )}

        <motion.div variants={item} className="relative">
          <button
            type="submit"
            disabled={status !== "idle"}
            className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-accent py-4 font-semibold text-bg transition-transform hover:scale-[1.02] disabled:cursor-wait disabled:hover:scale-100"
          >
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/4 -translate-x-full -skew-x-12 bg-white/40 transition-transform duration-700 group-hover:translate-x-[450%]"
            />
            <AnimatePresence mode="wait" initial={false}>
              {status === "idle" && (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="relative flex h-6 items-center gap-2"
                >
                  {isRegister ? t("auth.registerBtn") : t("auth.loginBtn")}
                  <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                </motion.span>
              )}
              {status === "busy" && (
                <motion.span
                  key="busy"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  className="relative flex h-6 items-center"
                >
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-bg border-t-transparent" />
                </motion.span>
              )}
              {status === "done" && (
                <motion.span
                  key="done"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative flex h-6 items-center"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                  </svg>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          {status === "done" && <Burst />}
        </motion.div>

        {/* {!isRegister && (
          <motion.p variants={item} className="text-center text-xs text-muted">
            {t("auth.demo")}
          </motion.p>
        )} */}
      </motion.div>
    </motion.form>
  );
}

/* ---------- page ---------- */

export default function Auth() {
  const { t } = useTranslation();
  const { pathname, state } = useLocation();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const calm = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 20 });
  const smy = useSpring(my, { stiffness: 60, damping: 20 });
  const rotateY = useTransform(smx, [-1, 1], [-5, 5]);
  const rotateX = useTransform(smy, [-1, 1], [4, -4]);

  useEffect(() => {
    const id = setTimeout(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      SLIDE_MS
    );
    return () => clearTimeout(id);
  }, [index]);

  const onMove = useCallback(
    (e) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    },
    [mx, my]
  );
  const onLeave = useCallback(() => setLeaving(true), []);

  const mode = pathname === "/register" ? "register" : "login";
  const isRegister = mode === "register";
  const dir = isRegister ? 1 : -1;
  const from = state?.from || "/";

  if (isLoggedIn) return <Navigate to={from} replace />;

  const tab = (active) =>
    `relative flex-1 py-3 text-center text-sm font-semibold transition-colors ${active ? "text-bg" : "text-text/60 hover:text-text"
    }`;

  return (
    <motion.main
      onMouseMove={onMove}
      animate={leaving ? { opacity: 0, scale: 1.05 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease }}
      className="relative min-h-screen overflow-hidden"
    >
      <Backdrop index={index} mx={smx} my={smy} calm={calm} />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1500px] px-4 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-14">
        <Caption index={index} setIndex={setIndex} />

        <section className="flex items-center justify-center py-8 sm:py-12 lg:justify-end">
          <div className="w-full max-w-md" style={{ perspective: 1200 }}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease }}
              className="mb-6 flex items-center justify-between"
            >
              <Link
                to="/"
                className="group inline-flex items-center gap-2 py-2 text-sm text-text/70 transition-colors hover:text-text"
              >
                <FiArrowLeft className="transition-transform group-hover:-translate-x-1" />
                {t("auth.back")}
              </Link>
              <div className="lg:hidden">
                <Logo />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease }}
              style={calm ? undefined : { rotateX, rotateY }}
              className="relative isolate"
            >
              <motion.div
                aria-hidden
                animate={calm ? undefined : { opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-6 -z-10 rounded-[3rem] bg-[#6d4cff]/25 blur-3xl"
              />

              <div className="relative rounded-[2rem] border border-white/10 bg-bg/55 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
                <span
                  aria-hidden
                  className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
                />

                <div className="relative flex rounded-full border border-white/10 bg-bg/60 p-1">
                  {["login", "register"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => navigate(`/${m}`, { state, replace: true })}
                      className={tab(mode === m)}
                    >
                      {mode === m && (
                        <motion.span
                          layoutId="auth-tab"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full bg-accent"
                        />
                      )}
                      <span className="relative">{t(`nav.${m}`)}</span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait" custom={dir}>
                  <motion.div
                    key={mode}
                    custom={dir}
                    variants={slide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease }}
                    className="mt-8"
                  >
                    {state?.from === "/checkout" && (
                      <motion.p
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-5 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent"
                      >
                        {t("auth.checkoutNotice")}
                      </motion.p>
                    )}
                    <h1 className="font-heading text-4xl font-extrabold tracking-tight">
                      {isRegister ? t("auth.registerTitle") : t("auth.loginTitle")}
                    </h1>
                    <p className="mb-8 mt-2 text-text/60">
                      {isRegister ? t("auth.registerSub") : t("auth.loginSub")}
                    </p>
                    <Form mode={mode} onLeave={onLeave} />
                    <p className="mt-8 text-center text-sm text-text/60">
                      {isRegister ? t("auth.haveAccount") : t("auth.noAccount")}{" "}
                      <Link
                        to={isRegister ? "/login" : "/register"}
                        state={state}
                        replace
                        className="inline-block py-2 font-semibold text-accent underline-offset-4 hover:underline"
                      >
                        {isRegister ? t("nav.login") : t("nav.register")}
                      </Link>
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </motion.main>
  );
}