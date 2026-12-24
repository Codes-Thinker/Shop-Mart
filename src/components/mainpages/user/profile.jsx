import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import { getMe, saveProfile } from "../../../api/auth";
import { useAuth } from "../../../context/authcontext";
import { useWishlist } from "../../../context/wishlistcontext";
import { orders } from "../../../data/orders";
import AvatarRing from "../../common/avatarring";
import CountUp from "../../common/countup";

const SHOW_STATS = false;

export default function Profile() {
  const { t } = useTranslation();
  const { user, authRequest, updateProfile } = useAuth();
  const { count } = useWishlist();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMe(authRequest)
      .then(({ data }) => {
        if (!data.profile) return;
        setName(data.profile.name);
        updateProfile({
          name: data.profile.name,
          phone: data.profile.phone ?? "",
          role: data.profile.role,
        });
      })
      .catch((error) => toast.error(error.message));
  }, [authRequest, updateProfile]);

  let addresses = 0;
  try {
    addresses =
      JSON.parse(localStorage.getItem(`sm_addresses_${user.email}`))?.length || 0;
  } catch {
    addresses = 0;
  }

  const clean = name.trim();
  const dirty = clean !== "" && clean !== user.name;

  const submit = async (e) => {
    e.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    try {
      await saveProfile(authRequest, { name: clean });
      updateProfile({ name: clean });
      toast.success(t("dash.saved"));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const box =
    "flex items-center gap-3 rounded-2xl border border-border bg-surface-2/40 px-4 transition-colors focus-within:border-accent";
  const input = "w-full min-w-0 bg-transparent py-3.5 outline-none";

  const stats = [
    { label: t("dash.statOrders"), value: orders.length },
    { label: t("dash.statWishlist"), value: count },
    { label: t("dash.addresses"), value: addresses },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-4xl font-extrabold tracking-tight">
          {t("dash.profileTitle")}
        </h1>
        <p className="mt-2 text-muted">{t("dash.profileSub")}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <form
          onSubmit={submit}
          className="space-y-5 rounded-3xl border border-border bg-surface p-6 sm:p-8"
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
            disabled={!dirty || saving}
            className="rounded-full bg-accent px-8 py-3.5 font-semibold text-bg transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            {t("dash.save")}
          </button>
        </form>

        <aside className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl"
          />
          <div className="relative flex flex-col items-center">
            <AvatarRing name={user.name} size={96} />
            <p className="mt-4 text-lg font-bold capitalize">{user.name}</p>
            <p className="max-w-full truncate text-sm text-muted">{user.email}</p>
            <span className="mt-3 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
              {user.role === "admin" ? t("dash.admin") : t("dash.customer")}
            </span>
          </div>

          {SHOW_STATS && (
            <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-border pt-5">
              {stats.map(({ label, value }) => (
                <div key={label}>
                  <p className="font-heading text-2xl font-extrabold">
                    <CountUp value={value} />
                  </p>
                  <p className="mt-1 text-xs text-muted">{label}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}