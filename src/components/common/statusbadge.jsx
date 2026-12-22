import { useTranslation } from "react-i18next";

const styles = {
  processing: "bg-yellow-400/15 text-yellow-300",
  shipped: "bg-sky-400/15 text-sky-300",
  delivered: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-red-400/15 text-red-300",
};

export default function StatusBadge({ status }) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.processing
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {t(`dash.status.${status}`, { defaultValue: status })}
    </span>
  );
}