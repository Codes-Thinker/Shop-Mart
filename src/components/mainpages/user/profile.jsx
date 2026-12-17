import { useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";

export default function Profile() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name);

  const submit = (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    updateProfile({ name: clean });
    toast.success(t("dash.saved"));
  };

  const box =
    "flex items-center gap-3 rounded-2xl border border-border bg-surface-2/40 px-4 focus-within:border-accent";
  const input = "w-full min-w-0 bg-transparent py-3.5 outline-none";

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-4xl font-extrabold tracking-tight">
          {t("dash.profileTitle")}
        </h1>
        <p className="mt-2 text-muted">{t("dash.profileSub")}</p>
      </div>

      <form
        onSubmit={submit}
        className="space-y-5 rounded-3xl border border-border bg-surface p-6"
      >
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-muted">
            {t("auth.name")}
          </span>
          <div className={box}>
            <FiUser className="text-muted" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={input}
            />
          </div>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-muted">
            {t("auth.email")}
          </span>
          <div className={`${box} opacity-60`}>
            <FiMail className="text-muted" />
            <input value={user.email} disabled className={input} />
            <FiLock className="text-muted" />
          </div>
          <span className="mt-1 block text-xs text-muted">
            {t("dash.emailLocked")}
          </span>
        </label>

        <div className="flex items-center justify-between rounded-2xl bg-surface-2/60 px-4 py-3 text-sm">
          <span className="text-muted">{t("dash.accountType")}</span>
          <span className="font-semibold text-accent">
            {user.role === "admin" ? t("dash.admin") : t("dash.customer")}
          </span>
        </div>

        <button
          type="submit"
          className="rounded-full bg-accent px-8 py-3.5 font-semibold text-bg transition-transform hover:scale-[1.03]"
        >
          {t("dash.save")}
        </button>
      </form>
    </div>
  );
}