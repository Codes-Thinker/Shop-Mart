import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight, FiMail, FiMessageCircle, FiPhone } from "react-icons/fi";
import Network from "../../common/network";

const ease = [0.22, 1, 0.36, 1];

const isOpenNow = () => {
  const d = new Date();
  const day = d.getDay();
  const h = d.getHours();
  return day >= 1 && day <= 5 && h >= 9 && h < 18;
};

export default function Hero() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(isOpenNow());
    const id = setInterval(() => setOpen(isOpenNow()), 60000);
    return () => clearInterval(id);
  }, []);

  const title = t("contactPage.hero.title", {
    defaultValue: "Questions, ideas or a missing parcel? Talk to a human.",
  });

  const channels = [
    {
      icon: FiMail,
      label: t("contactPage.hero.email", { defaultValue: "Email us" }),
      sub: "hello@shop-mart.com",
      href: "mailto:hello@shop-mart.com",
    },
    {
      icon: FiPhone,
      label: t("contactPage.hero.phone", { defaultValue: "Call us" }),
      sub: "+1 (555) 014-2200",
      href: "tel:+15550142200",
    },
    {
      icon: FiMessageCircle,
      label: t("contactPage.hero.write", { defaultValue: "Write a message" }),
      sub: t("contactPage.hero.writeSub", {
        defaultValue: "Reply within one working day",
      }),
      href: "#message",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden pb-10 pt-24 sm:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-1/4 h-[22rem] w-[22rem] rounded-full bg-glow/10 blur-3xl"
        />

        <Network />

        <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-8 sm:gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-primary"
            >
              <span className="h-px w-8 bg-primary/60" />
              {t("contactPage.hero.eyebrow", { defaultValue: "Contact" })}
            </motion.p>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {title.split(" ").map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  className="mr-[0.25em] inline-block overflow-hidden align-bottom"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.1 + i * 0.05, duration: 0.7, ease }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              {t("contactPage.hero.text", {
                defaultValue:
                  "Pick the channel that suits you. Every message is read by our support team, not a bot, and we answer within one working day.",
              })}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.6, ease }}
              className="mt-10 grid border-y border-border sm:grid-cols-3"
            >
              {channels.map(({ icon: Icon, label, sub, href }, i) => (
                <a
                  key={label}
                  href={href}
                  className={`group relative flex items-center gap-4 px-1 py-5 transition-colors sm:px-5 ${
                    i > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary/10 group-hover:shadow-[0_0_24px_-4px_var(--color-primary)]">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block truncate text-xs text-muted">{sub}</span>
                  </span>
                  <FiArrowUpRight
                    size={16}
                    className="shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </a>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.9, ease }}
            className="flex justify-center lg:col-span-5"
          >
            <div className="relative h-80 w-80 sm:h-[26rem] sm:w-[26rem]">
              <span className="absolute inset-0 rounded-full border border-primary/30" />
              <span className="absolute inset-8 rounded-full border border-dashed border-border" />
              <span className="absolute inset-16 rounded-full bg-linear-to-br from-primary/10 via-transparent to-glow/10" />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 24, ease: "linear", repeat: Infinity }}
                className="absolute inset-0"
              >
                <span className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_6px_rgba(200,245,66,0.18),0_0_28px_rgba(200,245,66,0.7)]" />
              </motion.div>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      open ? "bg-primary shadow-[0_0_10px_var(--color-primary)]" : "bg-muted/50"
                    }`}
                  />
                  {open
                    ? t("contactPage.hero.online", { defaultValue: "We're online" })
                    : t("contactPage.hero.offline", { defaultValue: "Back soon" })}
                </span>
                <span className="mt-3 font-heading text-5xl font-extrabold sm:text-6xl">
                  09–18
                </span>
                <span className="mt-2 text-sm text-muted">
                  {t("contactPage.hero.days", { defaultValue: "Monday to Friday" })}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}