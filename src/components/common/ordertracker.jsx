import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiCheckCircle, FiClock, FiTruck } from "react-icons/fi";
import { STATUSES } from "../../data/orders";

const steps = [
  { key: "processing", icon: FiClock },
  { key: "shipped", icon: FiTruck },
  { key: "delivered", icon: FiCheckCircle },
];

export default function OrderTracker({ status }) {
  const { t } = useTranslation();
  const current = Math.max(0, STATUSES.indexOf(status));
  const live = status !== "delivered";

  return (
    <div className="relative flex items-start justify-between">
      <div className="absolute left-[16.6%] right-[16.6%] top-5 h-0.5 bg-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(current / (steps.length - 1)) * 100}%` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="h-full bg-accent"
        />
      </div>

      {steps.map(({ key, icon: Icon }, i) => {
        const reached = i <= current;
        return (
          <div
            key={key}
            className="relative z-10 flex w-1/3 flex-col items-center gap-2 text-center"
          >
            <div className="relative">
              {live && i === current && (
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  className="absolute inset-0 rounded-full bg-accent"
                />
              )}
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.12, type: "spring", stiffness: 300 }}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  reached
                    ? "border-accent bg-accent text-bg"
                    : "border-border bg-surface text-muted"
                }`}
              >
                <Icon size={16} />
              </motion.span>
            </div>
            <span
              className={`text-xs font-medium ${
                reached ? "text-text" : "text-muted"
              }`}
            >
              {t(`dash.status.${key}`)}
            </span>
          </div>
        );
      })}
    </div>
  );
}