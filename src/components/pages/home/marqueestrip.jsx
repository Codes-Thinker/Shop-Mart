import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useTranslation } from "react-i18next";

const items = [
  { key: "drops", fallback: "New drops" },
  { key: "shipping", fallback: "Free shipping" },
  { key: "brands", fallback: "Top brands" },
];

const copies = [0, 1, 2, 3, 4, 5, 6, 7];

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

export default function MarqueeStrip() {
  const { t } = useTranslation();
  const baseX = useMotionValue(0);
  const direction = useRef(1);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-12.5, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    const boost = factor.get();
    if (boost < -0.05) direction.current = -1;
    if (boost > 0.05) direction.current = 1;
    const step = direction.current * 1 * (delta / 1000) * (1 + Math.abs(boost));
    baseX.set(baseX.get() - step);
  });

  return (
    <div className="overflow-hidden py-6 lg:py-8">
      <div className="-rotate-1 scale-105 bg-linear-to-r from-primary to-glow py-2 lg:py-3">
        <motion.div style={{ x }} className="flex w-max items-center whitespace-nowrap">
          {copies.map((copy) => (
            <div key={copy} aria-hidden={copy > 0} className="flex items-center">
              {items.map((item, i) => (
                <span key={item.key} className="flex items-center">
                  <span
                    className={`px-4 font-heading text-xl font-extrabold uppercase leading-none transition-colors hover:text-accent sm:text-2xl lg:px-6 lg:text-4xl ${
                      i % 2 ? "text-transparent" : "text-white"
                    }`}
                    style={i % 2 ? { WebkitTextStroke: "1px white" } : undefined}
                  >
                    {t(`home.marquee.${item.key}`, { defaultValue: item.fallback })}
                  </span>
                  <span className="text-lg text-bg lg:text-2xl">•</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}