import { motion } from "framer-motion";

export default function SectionTitle({
  eyebrow,
  title,
  text,
  align = "center",
  className = "mb-8 sm:mb-12",
}) {
  const center = align === "center";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`max-w-2xl ${center ? "mx-auto text-center" : ""} ${className}`}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-4 text-muted">{text}</p>}
    </motion.div>
  );
}