import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronRight,
  FiCreditCard,
  FiDollarSign,
  FiLock,
} from "react-icons/fi";
import { useCart } from "../../context/cartcontext";
import { formatPrice } from "../../utils/helpers";

const ease = [0.22, 1, 0.36, 1];
const FREE_SHIPPING = 50;
const STANDARD_FEE = 10;
const EXPRESS_FEE = 25;
const COUPONS = { SAVE10: 0.1, WELCOME15: 0.15 };
const COUNTRIES = [
  "Pakistan",
  "United States",
  "United Kingdom",
  "Canada",
  "United Arab Emirates",
  "France",
  "Germany",
];
const STEPS = ["shipping", "payment", "review"];

const initial = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postal: "",
  country: COUNTRIES[0],
  delivery: "standard",
  method: "card",
  cardNumber: "",
  cardName: "",
  expiry: "",
  cvc: "",
};

const loadCoupon = () => {
  try {
    const saved = localStorage.getItem("sm_coupon");
    return saved && COUPONS[saved] ? saved : "";
  } catch {
    return "";
  }
};

const saveOrder = (order) => {
  try {
    const list = JSON.parse(localStorage.getItem("sm_orders")) || [];
    const userEmail = JSON.parse(localStorage.getItem("sm_user"))?.email;
    localStorage.setItem("sm_orders", JSON.stringify([{ ...order, userEmail }, ...list]));
    localStorage.removeItem("sm_coupon");
  } catch {
    return;
  }
};

const formatCard = (value) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const validate = (step, form) => {
  const errors = {};
  if (step === 0) {
    if (!form.fullName.trim()) errors.fullName = "required";
    if (!form.email.trim()) errors.email = "required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      errors.email = "invalidEmail";
    if (form.phone.replace(/\D/g, "").length < 7) errors.phone = "invalidPhone";
    if (!form.address.trim()) errors.address = "required";
    if (!form.city.trim()) errors.city = "required";
    if (!form.postal.trim()) errors.postal = "required";
  }
  if (step === 1 && form.method === "card") {
    if (form.cardNumber.replace(/\D/g, "").length !== 16)
      errors.cardNumber = "invalidCard";
    if (!form.cardName.trim()) errors.cardName = "required";
    const [mm, yy] = form.expiry.split("/");
    const month = Number(mm);
    if (!mm || !yy || yy.length !== 2 || month < 1 || month > 12)
      errors.expiry = "invalidExpiry";
    if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = "invalidCvc";
  }
  return errors;
};

function Money({ value }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatPrice(v));

  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.8, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}

function Field({ label, error, className = "", children }) {
  const { t } = useTranslation();
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1 block text-sm text-red-400"
          >
            {t(`checkout.${error}`)}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function Option({ active, onClick, icon, title, note, right }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${
        active
          ? "border-accent bg-accent/10"
          : "border-border bg-surface/60 hover:border-accent/50"
      }`}
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          active ? "border-accent" : "border-border"
        }`}
      >
        {active && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
      </span>
      {icon && <span className="text-xl text-accent">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {note && <span className="block text-sm text-muted">{note}</span>}
      </span>
      {right && <span className="font-semibold">{right}</span>}
    </button>
  );
}

function Stepper({ step, labels }) {
  return (
    <div className="mt-8 flex items-center">
      {labels.map((label, i) => (
        <div key={label} className="flex flex-1 items-center last:flex-none">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{
                scale: i === step ? 1.1 : 1,
                backgroundColor: i <= step ? "var(--color-accent)" : "transparent",
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold ${
                i <= step ? "border-accent text-bg" : "border-border text-muted"
              }`}
            >
              {i < step ? <FiCheck /> : i + 1}
            </motion.span>
            <span
              className={`hidden text-sm font-semibold sm:block ${
                i <= step ? "text-text" : "text-muted"
              }`}
            >
              {label}
            </span>
          </div>
          {i < labels.length - 1 && (
            <div className="mx-3 h-0.5 flex-1 overflow-hidden rounded-full bg-border">
              <motion.div
                animate={{ width: i < step ? "100%" : "0%" }}
                transition={{ duration: 0.5, ease }}
                className="h-full bg-accent"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Success({ order }) {
  const { t } = useTranslation();

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-2xl flex-col items-center px-4 pb-12 sm:pb-24 pt-24 sm:pt-32 text-center sm:px-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
        className="flex h-28 w-28 items-center justify-center rounded-full bg-accent/15"
      >
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
          <motion.path
            d="M5 13l4 4L19 7"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
          />
        </svg>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5, ease }}
        className="mt-8 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl"
      >
        {t("checkout.orderPlaced")}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5, ease }}
        className="mt-3 max-w-md text-muted"
      >
        {t("checkout.thanks", { email: order.shipping.email })}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6, ease }}
        className="mt-10 w-full space-y-4 rounded-3xl border border-border bg-surface/60 p-6 text-left"
      >
        <div className="flex items-center justify-between">
          <span className="text-muted">{t("checkout.orderNumber")}</span>
          <span className="font-heading text-lg font-bold text-accent">
            {order.id}
          </span>
        </div>
        <ul className="space-y-3 border-t border-border pt-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 text-sm">
              <img loading="lazy" decoding="async"
                src={item.image}
                alt=""
                onError={(e) => (e.target.style.display = "none")}
                className="h-12 w-12 rounded-xl bg-surface-2 object-cover"
              />
              <span className="min-w-0 flex-1 truncate">
                {item.name} × {item.qty}
              </span>
              <span>{formatPrice(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="font-semibold">{t("checkout.total")}</span>
          <span className="font-heading text-2xl font-extrabold text-accent">
            {formatPrice(order.total)}
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8"
      >
        <Link
          to="/shop"
          className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-bg transition-transform hover:scale-105"
        >
          {t("checkout.continueShopping")}
          <FiArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </motion.main>
  );
}

export default function Checkout() {
  const { t } = useTranslation();
  const { items, subtotal, clearCart } = useCart();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [coupon] = useState(loadCoupon);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, order]);

  const discount = coupon ? subtotal * COUPONS[coupon] : 0;
  const shipping = useMemo(() => {
    if (form.delivery === "express") return EXPRESS_FEE;
    return subtotal >= FREE_SHIPPING ? 0 : STANDARD_FEE;
  }, [form.delivery, subtotal]);
  const total = subtotal - discount + shipping;

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const pick = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const next = () => {
    const found = validate(step, form);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep((s) => s + 1);
  };

  const place = () => {
    const placed = {
      id: `SM-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      items,
      subtotal,
      discount,
      total,
      delivery: form.delivery,
      status: "processing",
      payment: {
        method: form.method,
        last4:
          form.method === "card" ? form.cardNumber.replace(/\D/g, "").slice(-4) : "",
      },
    };
    const details = {
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      postal: form.postal,
      country: form.country,
    };
    const final = { ...placed, shippingFee: shipping, shipping: details };
    saveOrder(final);
    clearCart();
    setOrder(final);
  };

  if (order) return <Success order={order} />;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  const input = (key) =>
    `w-full rounded-2xl border bg-surface px-4 py-3 outline-none transition-colors placeholder:text-muted/50 focus:border-accent ${
      errors[key] ? "border-red-400" : "border-border"
    }`;

  const labels = STEPS.map((s) => t(`checkout.steps.${s}`));

  const panels = [
    <div key="shipping" className="space-y-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
        <Field label={t("checkout.fullName")} error={errors.fullName}>
          <input
            value={form.fullName}
            onChange={set("fullName")}
            autoComplete="name"
            className={input("fullName")}
          />
        </Field>
        <Field label={t("checkout.email")} error={errors.email}>
          <input
            value={form.email}
            onChange={set("email")}
            type="email"
            autoComplete="email"
            className={input("email")}
          />
        </Field>
        <Field label={t("checkout.phone")} error={errors.phone}>
          <input
            value={form.phone}
            onChange={set("phone")}
            type="tel"
            autoComplete="tel"
            className={input("phone")}
          />
        </Field>
        <Field label={t("checkout.country")}>
          <select
            value={form.country}
            onChange={set("country")}
            className={input("country")}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t("checkout.address")}
          error={errors.address}
          className="sm:col-span-2"
        >
          <input
            value={form.address}
            onChange={set("address")}
            autoComplete="street-address"
            className={input("address")}
          />
        </Field>
        <Field label={t("checkout.city")} error={errors.city}>
          <input
            value={form.city}
            onChange={set("city")}
            className={input("city")}
          />
        </Field>
        <Field label={t("checkout.postal")} error={errors.postal}>
          <input
            value={form.postal}
            onChange={set("postal")}
            className={input("postal")}
          />
        </Field>
      </div>

      <div>
        <h3 className="mb-3 font-heading text-lg font-bold">
          {t("checkout.delivery")}
        </h3>
        <div className="space-y-3">
          <Option
            active={form.delivery === "standard"}
            onClick={() => pick("delivery", "standard")}
            title={t("checkout.standard")}
            note={t("checkout.standardNote")}
            right={
              subtotal >= FREE_SHIPPING
                ? t("checkout.free")
                : formatPrice(STANDARD_FEE)
            }
          />
          <Option
            active={form.delivery === "express"}
            onClick={() => pick("delivery", "express")}
            title={t("checkout.express")}
            note={t("checkout.expressNote")}
            right={formatPrice(EXPRESS_FEE)}
          />
        </div>
      </div>
    </div>,

    <div key="payment" className="space-y-5">
      <div className="space-y-3">
        <Option
          active={form.method === "card"}
          onClick={() => pick("method", "card")}
          icon={<FiCreditCard />}
          title={t("checkout.card")}
        />
        <Option
          active={form.method === "cod"}
          onClick={() => pick("method", "cod")}
          icon={<FiDollarSign />}
          title={t("checkout.cod")}
          note={t("checkout.codNote")}
        />
      </div>

      <AnimatePresence mode="wait">
        {form.method === "card" && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2"
          >
            <Field
              label={t("checkout.cardNumber")}
              error={errors.cardNumber}
              className="sm:col-span-2"
            >
              <input
                value={form.cardNumber}
                onChange={(e) => {
                  pick("cardNumber", formatCard(e.target.value));
                  setErrors((p) => ({ ...p, cardNumber: undefined }));
                }}
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                className={input("cardNumber")}
              />
            </Field>
            <Field
              label={t("checkout.cardName")}
              error={errors.cardName}
              className="sm:col-span-2"
            >
              <input
                value={form.cardName}
                onChange={set("cardName")}
                autoComplete="cc-name"
                className={input("cardName")}
              />
            </Field>
            <Field label={t("checkout.expiry")} error={errors.expiry}>
              <input
                value={form.expiry}
                onChange={(e) => {
                  pick("expiry", formatExpiry(e.target.value));
                  setErrors((p) => ({ ...p, expiry: undefined }));
                }}
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/YY"
                className={input("expiry")}
              />
            </Field>
            <Field label={t("checkout.cvc")} error={errors.cvc}>
              <input
                value={form.cvc}
                onChange={(e) => {
                  pick("cvc", e.target.value.replace(/\D/g, "").slice(0, 4));
                  setErrors((p) => ({ ...p, cvc: undefined }));
                }}
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                className={input("cvc")}
              />
            </Field>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="flex items-center gap-2 text-sm text-muted">
        <FiLock className="text-accent" />
        {t("checkout.demoNote")}
      </p>
    </div>,

    <div key="review" className="space-y-5">
      <div className="rounded-2xl border border-border bg-surface/60 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold">{t("checkout.shipTo")}</h3>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="text-sm text-accent underline-offset-4 hover:underline"
          >
            {t("checkout.edit")}
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {form.fullName}
          <br />
          {form.address}, {form.city} {form.postal}
          <br />
          {form.country}
          <br />
          {form.email} · {form.phone}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface/60 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold">{t("checkout.paymentLabel")}</h3>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-sm text-accent underline-offset-4 hover:underline"
          >
            {t("checkout.edit")}
          </button>
        </div>
        <p className="mt-3 text-sm text-muted">
          {form.method === "card"
            ? `${t("checkout.card")} •••• ${form.cardNumber.replace(/\D/g, "").slice(-4)}`
            : t("checkout.cod")}
        </p>
        <p className="mt-1 text-sm text-muted">
          {form.delivery === "express"
            ? t("checkout.express")
            : t("checkout.standard")}
        </p>
      </div>
    </div>,
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-12 sm:pb-24 pt-24 sm:pt-28 sm:px-6 lg:px-8">
      <motion.nav
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-muted"
      >
        <Link to="/cart" className="transition-colors hover:text-text">
          {t("cart.title")}
        </Link>
        <FiChevronRight className="text-xs" />
        <span className="text-text">{t("checkout.title")}</span>
      </motion.nav>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6, ease }}
        className="mt-6 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl"
      >
        {t("checkout.title")}
      </motion.h1>

      <Stepper step={step} labels={labels} />

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 rounded-3xl border border-border bg-surface/40 p-5 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease }}
            >
              {panels[step]}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between gap-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="group flex items-center gap-2 text-muted transition-colors hover:text-text"
              >
                <FiArrowLeft className="transition-transform group-hover:-translate-x-1" />
                {t("checkout.back")}
              </button>
            ) : (
              <Link
                to="/cart"
                className="group flex items-center gap-2 text-muted transition-colors hover:text-text"
              >
                <FiArrowLeft className="transition-transform group-hover:-translate-x-1" />
                {t("cart.title")}
              </Link>
            )}

            {step < 2 ? (
              <button
                type="button"
                onClick={next}
                className="group flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-bg transition-transform hover:scale-105"
              >
                {t("checkout.continue")}
                <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <button
                type="button"
                onClick={place}
                className="group flex items-center gap-2 rounded-full bg-accent px-7 py-3 font-semibold text-bg transition-transform hover:scale-105"
              >
                <FiLock />
                {t("checkout.placeOrder")}
              </button>
            )}
          </div>
        </div>

        <motion.aside
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease }}
          className="space-y-5 rounded-3xl border border-border bg-surface/60 p-6 lg:sticky lg:top-28"
        >
          <h2 className="font-heading text-xl font-bold">
            {t("checkout.summary")}
          </h2>
          <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                <div className="relative">
                  <img loading="lazy" decoding="async"
                    src={item.image}
                    alt=""
                    onError={(e) => (e.target.style.display = "none")}
                    className="h-14 w-14 rounded-xl bg-surface-2 object-cover"
                  />
                  <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-bg">
                    {item.qty}
                  </span>
                </div>
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="font-semibold">
                  {formatPrice(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">{t("cart.subtotal")}</span>
              <Money value={subtotal} />
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-accent">
                <span>
                  {t("cartPage.discount")} ({coupon})
                </span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">{t("cartPage.shipping")}</span>
              <span className={shipping === 0 ? "text-accent" : ""}>
                {shipping === 0 ? t("cartPage.free") : formatPrice(shipping)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-5">
            <span className="font-semibold">{t("checkout.total")}</span>
            <span className="font-heading text-3xl font-extrabold text-accent">
              <Money value={total} />
            </span>
          </div>
        </motion.aside>
      </div>
    </main>
  );
}