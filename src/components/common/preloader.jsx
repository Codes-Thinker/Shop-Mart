import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const letters = "SHOP-MART".split("");
const ease = [0.76, 0, 0.24, 1];

export default function Preloader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem("sm_loaded"));

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      sessionStorage.setItem("sm_loaded", "1");
      setShow(false);
    }, 2600);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center">
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-surface"
            exit={{ y: "-100%", transition: { duration: 0.9, ease } }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-surface"
            exit={{ y: "100%", transition: { duration: 0.9, ease } }}
          />

          <motion.div
            className="relative z-10 flex flex-col items-center"
            exit={{ opacity: 0, scale: 1.3, transition: { duration: 0.5 } }}
          >
            <div className="flex overflow-hidden font-heading text-4xl font-extrabold tracking-wider sm:text-6xl">
              {letters.map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease }}
                  className={
                    i < 4 ? "text-text" : i === 4 ? "text-primary" : "text-accent"
                  }
                >
                  {char}
                </motion.span>
              ))}
            </div>

            <div className="mt-6 h-0.5 w-48 overflow-hidden rounded bg-border sm:w-64">
              <motion.div
                className="h-full origin-left bg-accent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.2, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}