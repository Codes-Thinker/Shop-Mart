import { motion } from "framer-motion";

export default function AvatarRing({ name = "", size = 48 }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full p-[3px]"
      style={{ width: size, height: size }}
    >
      <motion.span
        aria-hidden
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="absolute left-1/2 top-1/2 aspect-square w-[200%]"
        style={{
          x: "-50%",
          y: "-50%",
          background:
            "conic-gradient(from 0deg, var(--color-accent), var(--color-primary), transparent 60%, var(--color-accent))",
        }}
      />
      <span
        className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-surface bg-linear-to-br from-primary to-glow font-heading font-bold uppercase text-white"
        style={{ fontSize: size * 0.36 }}
      >
        {name.charAt(0)}
      </span>
    </div>
  );
}