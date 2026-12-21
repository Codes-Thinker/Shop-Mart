import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

export default function Globe() {
  const hostRef = useRef(null);
  const calm = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState(null);

  useEffect(() => {
    let live = true;
    let api = null;

    import("./globegl/scene").then(({ createGlobe }) => {
      if (!live || !hostRef.current) return;
      api = createGlobe(hostRef.current, {
        calm,
        onReady: () => setReady(true),
        onHover: setTip,
      });
    });

    return () => {
      live = false;
      api?.dispose();
    };
  }, [calm]);

  return (
    <div className="pointer-events-auto relative h-full w-full cursor-grab active:cursor-grabbing">
      <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_26%,transparent),transparent_66%)]" />
      <div
        className={`pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#3b2f7a,#171a26_70%)] transition-opacity duration-1000 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      />
      <div ref={hostRef} className="absolute inset-0" />
      {tip && (
        <div
          style={{ left: tip.x, top: tip.y }}
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border border-border bg-surface/90 px-3 py-1.5 text-xs font-semibold backdrop-blur-md"
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}