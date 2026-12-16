import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const selector = "[data-cursor-text], a, button, [data-cursor]";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState({ hover: false, label: "" });

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 700, damping: 38, mass: 0.25 });
  const ringY = useSpring(y, { stiffness: 700, damping: 38, mass: 0.25 });

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== "mouse") {
        setVisible(false);
        return;
      }
      x.set(e.clientX);
      y.set(e.clientY);
      setEnabled(true);
      setVisible(true);
    };

    const over = (e) => {
      const el = e.target.closest?.(selector);
      const off = el?.dataset?.cursor === "off";
      const next = {
        hover: !!el && !off,
        label: off ? "" : el?.dataset?.cursorText || "",
      };
      setState((prev) =>
        prev.hover === next.hover && prev.label === next.label ? prev : next
      );
    };

    const leave = () => setVisible(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mouseover", over);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [x, y]);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add("has-custom-cursor");
    return () => document.body.classList.remove("has-custom-cursor");
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = !!state.label;

  return (
    <motion.div
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none"
    >
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[200] -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent will-change-transform"
        style={{ x, y }}
        animate={{ opacity: hasLabel ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      />

      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[199] -ml-5 -mt-5 h-10 w-10 rounded-full border border-accent will-change-transform"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: hasLabel ? 2.2 : state.hover ? 1.6 : 1,
          backgroundColor: hasLabel
            ? "rgba(200,245,66,1)"
            : state.hover
              ? "rgba(200,245,66,0.18)"
              : "rgba(200,245,66,0)",
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />

      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[201] flex h-0 w-0 items-center justify-center"
        style={{ x: ringX, y: ringY }}
      >
        <motion.span
          animate={{ opacity: hasLabel ? 1 : 0, scale: hasLabel ? 1 : 0.5 }}
          transition={{ duration: 0.2 }}
          className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-bg"
        >
          {state.label}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}