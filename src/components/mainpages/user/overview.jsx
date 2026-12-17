import { Link } from "react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiArrowRight, FiDollarSign, FiPackage, FiTruck } from "react-icons/fi";
import { useAuth } from "../../../context/authcontext";
import { orders, getLines, getTotal } from "../../../data/orders";
import { formatPrice } from "../../../utils/helpers";
import StatusBadge from "../../common/statusbadge";

export default function Overview() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const recent = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  const spent = orders.reduce((sum, o) => sum + getTotal(o), 0);

  const stats = [
    { icon: FiPackage, label: t("dash.statOrders"), value: orders.length },
    {
      icon: FiTruck,
      label: t("dash.statTransit"),
      value: orders.filter((o) => o.status === "shipped").length,
    },
    { icon: FiDollarSign, label: t("dash.statSpent"), value: formatPrice(spent) },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-4xl font-extrabold capitalize tracking-tight">
          {t("dash.welcome", { name: user.name })}
        </h1>
        <p className="mt-2 text-muted">{t("dash.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
            className="rounded-3xl border border-border bg-surface p-6"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Icon size={20} />
            </span>
            <p className="mt-5 font-heading text-3xl font-extrabold">{value}</p>
            <p className="mt-1 text-sm text-muted">{label}</p>
          </motion.div>
        ))}
      </div>

      <section className="rounded-3xl border border-border bg-surface p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold">{t("dash.recent")}</h2>
          <Link
            to="/dashboard/orders"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-accent"
          >
            {t("dash.viewAll")}
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="py-8 text-center text-muted">{t("dash.noOrders")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((order) => {
              const lines = getLines(order);
              return (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-4 py-4"
                >
                  <div className="flex -space-x-3">
                    {lines.slice(0, 3).map(({ product }) => (
                      <img
                        key={product.id}
                        src={product.image}
                        alt=""
                        className="h-12 w-12 rounded-xl border-2 border-surface bg-surface-2 object-cover"
                      />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{order.id}</p>
                    <p className="text-sm text-muted">{order.date}</p>
                  </div>
                  <StatusBadge status={order.status} />
                  <p className="w-24 text-right font-bold">
                    {formatPrice(getTotal(order))}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}