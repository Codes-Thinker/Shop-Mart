import { useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  SiAcer,
  SiApple,
  SiAsus,
  SiBose,
  SiDell,
  SiGoogle,
  SiHp,
  SiJbl,
  SiLenovo,
  SiLg,
  SiNikon,
  SiPlaystation,
  SiRazer,
  SiSamsung,
  SiSony,
  SiXiaomi,
} from "react-icons/si";

const ease = [0.22, 1, 0.36, 1];

const sizes = {
  icon: "h-8 w-8 sm:h-9 sm:w-9",
  mid: "h-14 w-14 sm:h-[72px] sm:w-[72px]",
  wide: "h-20 w-20 sm:h-24 sm:w-24",
};

const brands = [
  { name: "Apple", icon: SiApple, color: "#ffffff", size: "icon" },
  { name: "Samsung", icon: SiSamsung, color: "#4f6bff", size: "wide" },
  { name: "Sony", icon: SiSony, color: "#ffffff", size: "wide" },
  { name: "Xiaomi", icon: SiXiaomi, color: "#ff6900", size: "icon" },
  { name: "Google", icon: SiGoogle, color: "#4285f4", size: "icon" },
  { name: "LG", icon: SiLg, color: "#e6296b", size: "mid" },
  { name: "Bose", icon: SiBose, color: "#ffffff", size: "wide" },
  { name: "JBL", icon: SiJbl, color: "#ff3b1f", size: "icon" },
  { name: "Dell", icon: SiDell, color: "#1ea7e8", size: "icon" },
  { name: "HP", icon: SiHp, color: "#1aa7e8", size: "icon" },
  { name: "Lenovo", icon: SiLenovo, color: "#e2231a", size: "wide" },
  { name: "ASUS", icon: SiAsus, color: "#3b8bff", size: "wide" },
  { name: "Acer", icon: SiAcer, color: "#83b81a", size: "wide" },
  { name: "Razer", icon: SiRazer, color: "#44d62c", size: "icon" },
  { name: "PlayStation", icon: SiPlaystation, color: "#2f8cff", size: "icon" },
  { name: "Nikon", icon: SiNikon, color: "#ffe100", size: "mid" },
];

const copies = [0, 1, 2];

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

export default function Brands() {
  const { t } = useTranslation();
  const [active, setActive] = useState(null);

  const baseX = useMotionValue(0);
  const speed = useRef(1);
  const target = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-100 / 3, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    speed.current += (target.current - speed.current) * 0.08;
    baseX.set(baseX.get() - 0.8 * speed.current * (delta / 1000));
  });

  const enter = (name) => (e) => {
    if (e.pointerType !== "mouse") return;
    target.current = 0;
    setActive(name);
  };

  const leave = () => {
    target.current = 1;
    setActive(null);
  };

  return (
    <section id="brands" className="pb-4 pt-2">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease }}
        className="mx-auto mb-6 max-w-7xl px-4 text-center font-heading text-2xl font-bold sm:px-6 sm:text-3xl lg:px-8"
      >
        {t("home.brands.title", {
          defaultValue: "Top brands, all in one place",
        })}
      </motion.h2>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.15 }}
        onPointerLeave={leave}
        className="overflow-hidden border-y border-border/60 py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      >
        <motion.div style={{ x }} className="flex w-max items-center">
          {copies.map((copy) =>
            brands.map(({ name, icon: Icon, color, size }) => {
              const lit = active === name;
              const dim = active && !lit;

              return (
                <div
                  key={`${copy}-${name}`}
                  aria-hidden={copy > 0}
                  onPointerEnter={enter(name)}
                  className="flex h-12 shrink-0 items-center px-5 sm:px-8"
                >
                  <Icon
                    aria-label={name}
                    style={{ color: lit ? color : undefined }}
                    className={`shrink-0 transition-all duration-300 ${sizes[size]} ${
                      lit ? "scale-125" : "text-text/60"
                    } ${dim ? "opacity-25" : "opacity-100"}`}
                  />
                </div>
              );
            })
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}