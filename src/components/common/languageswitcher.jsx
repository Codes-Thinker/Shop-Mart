import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const langs = ["en", "fr"];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.resolvedLanguage || i18n.language;

  return (
    <div className="flex rounded-full border border-border bg-surface/60 p-0.5 text-xs font-semibold">
      {langs.map((lang) => (
        <button
          key={lang}
          onClick={() => i18n.changeLanguage(lang)}
          className="relative z-10 rounded-full px-3 py-1.5 uppercase"
        >
          {current === lang && (
            <motion.span
              layoutId="lang-pill"
              className="absolute inset-0 -z-10 rounded-full bg-primary"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className={current === lang ? "text-white" : "text-muted"}>
            {lang}
          </span>
        </button>
      ))}
    </div>
  );
}