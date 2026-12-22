import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { FiStar } from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

export default function ReviewList({ product }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [all, setAll] = useState(() => read("sm_reviews", {}));
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const list = all[product.id] || [];
  const bought = read("sm_orders", []).some(
    (o) => o.userEmail === user?.email && o.items.some((i) => i.id === product.id)
  );

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 10) return;
    const review = { email: user.email, name: user.name, stars, text: text.trim(), verified: bought };
    const next = { ...all, [product.id]: [review, ...list.filter((r) => r.email !== user.email)] };
    localStorage.setItem("sm_reviews", JSON.stringify(next));
    setAll(next);
    setText("");
  };

  return (
    <div className="space-y-4">
      {user ? (
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-surface/60 p-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setStars(n)} aria-label={`${n}`} className="text-accent transition hover:scale-125">
                <FiStar className={`h-6 w-6 ${n <= stars ? "fill-current" : "opacity-30"}`} />
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder={t("product.reviews.placeholder", { defaultValue: "Write at least 10 characters" })}
            className="w-full rounded-2xl border border-border bg-surface px-4 py-3 outline-none focus:border-accent"
          />
          <button type="submit" disabled={text.trim().length < 10} className="rounded-full bg-accent px-6 py-2 font-semibold text-bg transition hover:brightness-110 disabled:opacity-40">
            {t("product.reviews.submit", { defaultValue: "Post review" })}
          </button>
        </form>
      ) : (
        <Link to="/login" className="inline-block font-semibold text-accent hover:underline">
          {t("product.reviews.login", { defaultValue: "Log in to write a review" })}
        </Link>
      )}

      {list.length === 0 && (
        <p className="text-sm text-muted">{t("product.reviews.none", { defaultValue: "No written reviews yet." })}</p>
      )}

      {list.map((r) => (
        <motion.div key={r.email} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border bg-surface/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{r.name}</p>
            <span className="text-accent">{"★".repeat(r.stars)}</span>
          </div>
          {r.verified && (
            <p className="text-xs text-accent">{t("product.reviews.verified", { defaultValue: "Verified buyer" })}</p>
          )}
          <p className="mt-2 break-words text-sm leading-relaxed text-muted">{r.text}</p>
        </motion.div>
      ))}
    </div>
  );
}