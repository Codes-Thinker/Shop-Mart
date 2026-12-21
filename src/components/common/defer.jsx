import { Suspense, useEffect, useRef, useState } from "react";

export default function Defer({ children, minHeight = 480 }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window)
  );

  useEffect(() => {
    if (ready) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready]);

  if (ready) return <Suspense fallback={<div style={{ minHeight }} />}>{children}</Suspense>;
  return <div ref={ref} style={{ minHeight }} aria-hidden />;
}
