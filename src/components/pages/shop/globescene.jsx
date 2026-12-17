import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FiCamera, FiHeadphones, FiSmartphone, FiWatch } from "react-icons/fi";
import { LuGamepad2, LuLaptop } from "react-icons/lu";
import {
  SiApple,
  SiPlaystation,
  SiRazer,
  SiSamsung,
  SiSony,
} from "react-icons/si";
import { categoryCounts } from "../../../hooks/useshopfilters";

const hexes = [
  { id: "smartphones", icon: FiSmartphone, x: 22, y: 80 },
  { id: "laptops", icon: LuLaptop, x: 33, y: 74 },
  { id: "audio", icon: FiHeadphones, x: 44, y: 80 },
  { id: "smartwatches", icon: FiWatch, x: 55, y: 74 },
  { id: "cameras", icon: FiCamera, x: 66, y: 80 },
  { id: "gaming", icon: LuGamepad2, x: 77, y: 74 },
];

const logos = [
  { Icon: SiApple, size: "text-2xl" },
  { Icon: SiSamsung, size: "text-5xl" },
  { Icon: SiSony, size: "text-5xl" },
  { Icon: SiPlaystation, size: "text-3xl" },
  { Icon: SiRazer, size: "text-3xl" },
];

const hexClip = "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)";

const toRgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const dots = Array.from({ length: 2200 }, (_, i) => {
  const y = 1 - (i / 2199) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

const ribbons = Array.from({ length: 6 }, (_, k) => ({
  rx: k * 0.5 - 1.2,
  rz: k * 1.05,
  speed: 0.5 + (k % 3) * 0.2,
}));

function spin([x, y, z], yaw, pitch) {
  const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
  const z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [
    x1,
    y * Math.cos(pitch) - z1 * Math.sin(pitch),
    y * Math.sin(pitch) + z1 * Math.cos(pitch),
  ];
}

export default function GlobeScene({ category, tint, onSelect }) {
  const { t } = useTranslation();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const logoRefs = useRef([]);
  const tintRef = useRef(tint);
  const mouse = useRef({ x: -999, y: -999 });

  useEffect(() => {
    tintRef.current = tint;
  }, [tint]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const color = toRgb(tintRef.current);
    let size = 0;
    let frame = 0;
    let time = 0;
    let last = performance.now();

    const resize = () => {
      size = wrap.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const watcher = new ResizeObserver(resize);
    watcher.observe(wrap);
    resize();

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      time += Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!size || wrap.getBoundingClientRect().bottom < 0) return;

      const c = size / 2;
      const R = size * 0.35;
      const m = mouse.current;
      toRgb(tintRef.current).forEach((v, i) => {
        color[i] += (v - color[i]) * 0.05;
      });
      const rgb = color.map(Math.round).join(",");
      const yaw = time * 0.2;

      const project = ([x, y, z]) => {
        const scale = R * (1 + z * 0.12);
        const px = c + x * scale;
        const py = c + y * scale;
        const dx = px - m.x;
        const dy = py - m.y;
        const d = Math.hypot(dx, dy);
        if (d >= 110 || d === 0) return [px, py];
        const push = (1 - d / 110) ** 2 * 40;
        return [px + (dx / d) * push, py + (dy / d) * push];
      };

      ctx.clearRect(0, 0, size, size);
      ctx.globalCompositeOperation = "lighter";

      const glow = ctx.createRadialGradient(c, c, R * 0.2, c, c, R * 1.4);
      glow.addColorStop(0, `rgba(${rgb},0.2)`);
      glow.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      dots.forEach((dot, i) => {
        const p = spin(dot, yaw, -0.35);
        const [px, py] = project(p);
        const depth = (p[2] + 1) / 2;
        const s = 1 + depth;
        ctx.globalAlpha = 0.12 + depth * 0.7;
        ctx.fillStyle = i % 3 === 0 ? "#a5f3fc" : `rgb(${rgb})`;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      });
      ctx.globalAlpha = 1;

      ribbons.forEach((band, k) => {
        const inner = [];
        const outer = [];

        for (let j = 0; j <= 80; j++) {
          const s = j / 80;
          const u = k + time * band.speed * 0.5 + s * Math.PI * 1.6;
          const wave =
            0.1 * Math.sin(3 * u + time * band.speed) +
            0.06 * Math.sin(5 * u - time + k);
          const width = Math.sin(s * Math.PI) * 0.2;
          const lift = 0.25 * Math.sin(2 * u + time * 0.6 + k);

          [1.05 + wave, 1.05 + wave + width].forEach((r, edge) => {
            const flat = [
              Math.cos(u) * r,
              (lift + edge * width) * r,
              Math.sin(u) * r,
            ];
            const point = project(
              spin(spin(flat, band.rz, band.rx), yaw * 0.4, -0.35)
            );
            (edge ? outer : inner).push(point);
          });
        }

        ctx.beginPath();
        [...inner, ...[...outer].reverse()].forEach(([x, y], i) =>
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        );
        ctx.fillStyle = `rgba(${rgb},0.1)`;
        ctx.fill();

        for (let line = 0; line <= 5; line++) {
          const mix = line / 5;
          ctx.beginPath();
          inner.forEach(([x, y], i) => {
            const px = x + (outer[i][0] - x) * mix;
            const py = y + (outer[i][1] - y) * mix;
            if (i) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          });
          ctx.strokeStyle =
            line === 5 ? "rgba(165,243,252,0.5)" : `rgba(${rgb},0.18)`;
          ctx.stroke();
        }
      });

      logoRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = time * 0.25 + (i * Math.PI * 2) / logos.length;
        const z = Math.sin(a);
        const x = c + Math.cos(a) * R * 1.2;
        const y = c - R * 0.3 + z * R * 0.4 + Math.cos(a) * R * 0.18;
        el.style.transform = `translate(${x - 28}px, ${y - 28}px) scale(${
          0.95 + z * 0.15
        })`;
        el.style.zIndex = z > 0 ? 20 : 0;
        el.style.opacity = z > 0 ? 1 : 0.65;
      });
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2 }}
      className="hidden lg:block"
    >
      <div
        ref={wrapRef}
        onPointerMove={(e) => {
          const r = wrapRef.current.getBoundingClientRect();
          mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        }}
        onPointerLeave={() => {
          mouse.current = { x: -999, y: -999 };
        }}
        className="relative mx-auto aspect-square w-full max-w-[620px]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {logos.map(({ Icon, size }, i) => (
          <div
            key={i}
            ref={(el) => {
              logoRefs.current[i] = el;
            }}
            className="pointer-events-none absolute left-0 top-0 flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-bg/80 text-white"
          >
            <Icon className={size} />
          </div>
        ))}

        {hexes.map(({ id, icon: Icon, x, y }) => {
          const active = category === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(active ? "all" : id)}
              aria-label={t(`categories.${id}`, { defaultValue: id })}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="group absolute z-30 aspect-[1/0.87] w-[12%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 hover:z-40 hover:scale-110"
            >
              <span
                style={{ clipPath: hexClip }}
                className={`absolute inset-0 ${
                  active ? "bg-accent" : "bg-white/40 group-hover:bg-accent"
                }`}
              />
              <span
                style={{ clipPath: hexClip }}
                className="absolute inset-[1.5px] flex items-center justify-center bg-bg/80"
              >
                <Icon
                  className={`text-2xl ${
                    active
                      ? "text-accent"
                      : "text-white group-hover:text-accent"
                  }`}
                />
              </span>
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100">
                {t(`categories.${id}`, { defaultValue: id })} ·{" "}
                {categoryCounts[id] || 0}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}