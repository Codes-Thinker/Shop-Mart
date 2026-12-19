import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

const whole = (v) => Math.round(v);

export default function CountUp({ value, format = whole }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, format);

  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.2, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}