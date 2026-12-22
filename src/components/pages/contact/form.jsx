import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  FiCheck,
  FiInstagram,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSend,
  FiTwitter,
  FiYoutube,
} from "react-icons/fi";

const ease = [0.22, 1, 0.36, 1];
const TOPICS = ["order", "shipping", "returns", "partner", "other"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = 500;

const inputClass = (error) =>
  `w-full rounded-xl border bg-bg/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-primary ${
    error ? "border-red-500/70" : "border-border"
  }`;

const socialUrls = {
  facebook: "https://www.facebook.com",
  instagram: "https://www.instagram.com",
  twitter: "https://x.com",
  x: "https://x.com",
  youtube: "https://www.youtube.com",
  linkedin: "https://www.linkedin.com",
};

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1.5 text-xs text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Form() {
  const { t } = useTranslation();
  const [values, setValues] = useState({
    topic: "order",
    name: "",
    email: "",
    order: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState("");

  const set = (key) => (e) => {
    const value = key === "message" ? e.target.value.slice(0, MAX) : e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  };

  const validate = () => {
    const next = {};
    if (values.name.trim().length < 2) {
      next.name = t("contactPage.form.errors.name", {
        defaultValue: "Please tell us your name.",
      });
    }
    if (!EMAIL_RE.test(values.email.trim())) {
      next.email = t("contactPage.form.errors.email", {
        defaultValue: "Enter a valid email address.",
      });
    }
    if (values.message.trim().length < 10) {
      next.message = t("contactPage.form.errors.message", {
        defaultValue: "Write at least 10 characters so we can help.",
      });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);
    setTimeout(() => {
      const ref = `SM-${Math.floor(100000 + Math.random() * 900000)}`;
      try {
        const list = JSON.parse(localStorage.getItem("sm_messages") || "[]");
        list.unshift({ ...values, ref, date: new Date().toISOString() });
        localStorage.setItem("sm_messages", JSON.stringify(list.slice(0, 50)));
      } catch {
        // storage unavailable
      }
      setReference(ref);
      setLoading(false);
      toast.success(
        t("contactPage.form.toast", { defaultValue: "Message sent. Thank you!" })
      );
    }, 900);
  };

  const again = () => {
    setReference("");
    setValues({ topic: "order", name: "", email: "", order: "", message: "" });
  };

  const details = [
    {
      icon: FiMail,
      label: t("contactPage.details.email", { defaultValue: "Email" }),
      value: "hello@shop-mart.com",
      href: "mailto:hello@shop-mart.com",
    },
    {
      icon: FiPhone,
      label: t("contactPage.details.phone", { defaultValue: "Phone" }),
      value: "+1 (555) 014-2200",
      href: "tel:+15550142200",
    },
    {
      icon: FiMapPin,
      label: t("contactPage.details.address", { defaultValue: "Studio" }),
      value: "221 Market Street, London",
      href: "https://www.google.com/maps/search/?api=1&query=221+Market+Street+London",
    },
  ];

  const socials = [
    { icon: FiInstagram, name: "Instagram" },
    { icon: FiTwitter, name: "Twitter" },
    { icon: FiLinkedin, name: "LinkedIn" },
    { icon: FiYoutube, name: "YouTube" },
  ];

  return (
    <section id="message" className="scroll-mt-24 py-12 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 sm:gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease }}
          className="lg:col-span-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            {t("contactPage.form.eyebrow", { defaultValue: "Get in touch" })}
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("contactPage.form.title", { defaultValue: "Tell us what you need" })}
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted">
            {t("contactPage.form.text", {
              defaultValue:
                "Choose a topic, add a few details and we will route your message to the right person.",
            })}
          </p>

          <ul className="mt-10 border-t border-border">
            {details.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="border-b border-border">
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group flex items-center gap-4 py-5 transition-transform duration-300 hover:translate-x-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition-colors group-hover:border-primary group-hover:bg-primary/10">
                    <Icon size={18} />
                  </span>
                  <span>
                    <span className="block text-xs uppercase tracking-widest text-muted">
                      {label}
                    </span>
                    <span className="block font-medium transition-colors group-hover:text-primary">
                      {value}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-muted">
              {t("contactPage.details.follow", { defaultValue: "Follow" })}
            </span>
            {socials.map(({ icon: Icon, name }) => (
              <a
                key={name}
                href={socialUrls[name.toLowerCase().split(" ")[0]]}
                target="_blank"
                rel="noreferrer"
                aria-label={name}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:text-primary"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ delay: 0.1, duration: 0.7, ease }}
          className="lg:col-span-7"
        >
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface/70 p-6 backdrop-blur-sm sm:p-9">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
            />

            <AnimatePresence mode="wait">
              {reference ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.45, ease }}
                  className="relative flex min-h-[28rem] flex-col items-center justify-center text-center"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="flex h-20 w-20 items-center justify-center rounded-full border border-primary/50 bg-primary/10 text-primary shadow-[0_0_40px_-6px_var(--color-primary)]"
                  >
                    <FiCheck size={34} />
                  </motion.span>
                  <h3 className="mt-6 font-heading text-2xl font-extrabold">
                    {t("contactPage.form.successTitle", {
                      defaultValue: "Message received",
                    })}
                  </h3>
                  <p className="mt-3 max-w-sm text-muted">
                    {t("contactPage.form.successText", {
                      defaultValue:
                        "We will reply to your email within one working day.",
                    })}
                  </p>
                  <p className="mt-6 rounded-full border border-border px-4 py-1.5 text-sm">
                    <span className="text-muted">
                      {t("contactPage.form.reference", { defaultValue: "Reference" })}
                      {": "}
                    </span>
                    <span className="font-semibold">{reference}</span>
                  </p>
                  <button
                    type="button"
                    onClick={again}
                    className="mt-8 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {t("contactPage.form.another", {
                      defaultValue: "Send another message",
                    })}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative space-y-6"
                >
                  <div>
                    <p className="mb-3 text-sm font-medium">
                      {t("contactPage.form.topicLabel", {
                        defaultValue: "What is it about?",
                      })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((topic) => {
                        const active = values.topic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setValues((v) => ({ ...v, topic }))}
                            className={`rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
                              active
                                ? "border-primary bg-primary/15 text-text shadow-[0_0_20px_-6px_var(--color-primary)]"
                                : "border-border text-muted hover:border-primary/60 hover:text-text"
                            }`}
                          >
                            {t(`contactPage.form.topics.${topic}`, {
                              defaultValue: {
                                order: "My order",
                                shipping: "Shipping",
                                returns: "Returns",
                                partner: "Partnership",
                                other: "Something else",
                              }[topic],
                            })}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field
                      id="c-name"
                      label={t("contactPage.form.name", { defaultValue: "Full name" })}
                      error={errors.name}
                    >
                      <input
                        id="c-name"
                        value={values.name}
                        onChange={set("name")}
                        autoComplete="name"
                        placeholder="Emma Johnson"
                        className={inputClass(errors.name)}
                      />
                    </Field>
                    <Field
                      id="c-email"
                      label={t("contactPage.form.email", { defaultValue: "Email" })}
                      error={errors.email}
                    >
                      <input
                        id="c-email"
                        type="email"
                        value={values.email}
                        onChange={set("email")}
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={inputClass(errors.email)}
                      />
                    </Field>
                  </div>

                  <Field
                    id="c-order"
                    label={t("contactPage.form.order", {
                      defaultValue: "Order number",
                    })}
                    hint={t("contactPage.form.optional", { defaultValue: "Optional" })}
                  >
                    <input
                      id="c-order"
                      value={values.order}
                      onChange={set("order")}
                      placeholder="SM-123456"
                      className={inputClass(false)}
                    />
                  </Field>

                  <Field
                    id="c-message"
                    label={t("contactPage.form.message", { defaultValue: "Message" })}
                    hint={`${values.message.length}/${MAX}`}
                    error={errors.message}
                  >
                    <textarea
                      id="c-message"
                      rows={5}
                      value={values.message}
                      onChange={set("message")}
                      placeholder={t("contactPage.form.placeholder", {
                        defaultValue: "Tell us how we can help...",
                      })}
                      className={`${inputClass(errors.message)} resize-none`}
                    />
                    <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-border">
                      <motion.div
                        animate={{ scaleX: values.message.length / MAX }}
                        transition={{ duration: 0.25 }}
                        style={{ transformOrigin: "left" }}
                        className="h-full bg-linear-to-r from-primary to-glow"
                      />
                    </div>
                  </Field>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex w-full items-center justify-center gap-3 rounded-full bg-accent px-8 py-4 text-sm font-bold text-bg transition-all duration-300 hover:shadow-[0_0_32px_-4px_rgba(200,245,66,0.6)] disabled:opacity-70 sm:w-auto"
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-bg/30 border-t-bg" />
                        {t("contactPage.form.sending", { defaultValue: "Sending..." })}
                      </>
                    ) : (
                      <>
                        {t("contactPage.form.send", { defaultValue: "Send message" })}
                        <FiSend
                          size={16}
                          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}