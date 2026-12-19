import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { isLand } from "../../../data/landmask";

const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

const toVec = (lat, lon) => {
  const a = lat * D2R;
  const o = lon * D2R;
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
};

const DOT_N = 4000;
const DX = new Float32Array(DOT_N);
const DY = new Float32Array(DOT_N);
const DZ = new Float32Array(DOT_N);
const DL = new Uint8Array(DOT_N);

(() => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < DOT_N; i++) {
    const y = 1 - (i / (DOT_N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    DX[i] = Math.cos(th) * r;
    DY[i] = y;
    DZ[i] = Math.sin(th) * r;
    DL[i] = isLand(Math.asin(y) / D2R, Math.atan2(DX[i], DZ[i]) / D2R) ? 1 : 0;
  }
})();

const GRID = (() => {
  const lines = [];
  for (let lon = 0; lon < 360; lon += 30) {
    const pts = [];
    for (let lat = -80; lat <= 80; lat += 8) pts.push(...toVec(lat, lon));
    lines.push(new Float32Array(pts));
  }
  for (const lat of [-60, -30, 0, 30, 60]) {
    const pts = [];
    for (let lon = 0; lon <= 360; lon += 10) pts.push(...toVec(lat, lon));
    lines.push(new Float32Array(pts));
  }
  return lines;
})();

const CITIES = [
  ["Karachi", 24.86, 67.0, 1],
  ["Dubai", 25.2, 55.3, 1],
  ["London", 51.5, -0.1, 1],
  ["New York", 40.7, -74, 1],
  ["Singapore", 1.35, 103.8, 1],
  ["Tokyo", 35.7, 139.7],
  ["Sydney", -33.9, 151.2],
  ["Sao Paulo", -23.5, -46.6],
  ["Lagos", 6.5, 3.4],
  ["Istanbul", 41, 28.9],
  ["Los Angeles", 34, -118.2],
  ["Cape Town", -33.9, 18.4],
  ["Moscow", 55.8, 37.6],
  ["Seoul", 37.6, 127],
].map(([name, lat, lon, hub]) => ({ name, hub: !!hub, v: toVec(lat, lon) }));

const at = (name) => CITIES.find((c) => c.name === name).v;

const PAIRS = [
  ["Karachi", "Dubai"], ["Karachi", "London"], ["Karachi", "Singapore"],
  ["Karachi", "Lagos"], ["Karachi", "Istanbul"], ["Karachi", "Tokyo"],
  ["Karachi", "Moscow"], ["Dubai", "London"], ["Dubai", "Cape Town"],
  ["Dubai", "Sydney"], ["London", "New York"], ["London", "Lagos"],
  ["New York", "Los Angeles"], ["New York", "Sao Paulo"], ["Singapore", "Tokyo"],
  ["Singapore", "Sydney"], ["Singapore", "Seoul"], ["Tokyo", "Los Angeles"],
  ["Istanbul", "Moscow"], ["Cape Town", "Sao Paulo"],
];

const ARC_N = 96;

const arc = (a, b) => {
  const out = new Float32Array((ARC_N + 1) * 3);
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(dot);
  const s = Math.sin(w) || 1e-6;
  const lift = 0.12 + 0.36 * (w / Math.PI);
  for (let i = 0; i <= ARC_N; i++) {
    const t = i / ARC_N;
    const k1 = Math.sin((1 - t) * w) / s;
    const k2 = Math.sin(t * w) / s;
    const h = 1 + lift * Math.sin(Math.PI * t);
    out[i * 3] = (a[0] * k1 + b[0] * k2) * h;
    out[i * 3 + 1] = (a[1] * k1 + b[1] * k2) * h;
    out[i * 3 + 2] = (a[2] * k1 + b[2] * k2) * h;
  }
  return out;
};

const ROUTES = PAIRS.map(([from, to], i) => ({
  pts: arc(at(from), at(to)),
  cycle: 5200 + ((i * 617) % 3000),
  offset: (i * 1337) % 7000,
}));

const RING_N = 160;
const RING = (() => {
  const out = new Float32Array(RING_N * 3);
  for (let i = 0; i < RING_N; i++) {
    const th = (i / RING_N) * TAU;
    const x0 = Math.cos(th) * 1.32;
    const z0 = Math.sin(th) * 1.32;
    const y1 = -z0 * Math.sin(0.9);
    out[i * 3] = x0 * Math.cos(-0.35) - y1 * Math.sin(-0.35);
    out[i * 3 + 1] = x0 * Math.sin(-0.35) + y1 * Math.cos(-0.35);
    out[i * 3 + 2] = z0 * Math.cos(0.9);
  }
  return out;
})();

const SEG = 14;
const SAMPLES = SEG * 4;
const PX = new Float32Array(SAMPLES + 1);
const PY = new Float32Array(SAMPLES + 1);
const PV = new Uint8Array(SAMPLES + 1);

export default function Globe() {
  const ref = useRef(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const out = new Float64Array(3);
    const sx = new Float32Array(DOT_N);
    const sy = new Float32Array(DOT_N);
    const bk = new Int8Array(DOT_N);
    const t0 = performance.now();

    let size = 0;
    let raf = 0;
    let running = false;
    let visible = false;
    let base = null;
    let c = 0;
    let R = 0;
    let cr = 1;
    let sr = 0;
    let ct = 1;
    let st = 0;

    const glow = (() => {
      const g = document.createElement("canvas");
      g.width = 64;
      g.height = 64;
      const gx = g.getContext("2d");
      const grad = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(220,252,255,1)");
      grad.addColorStop(0.3, "rgba(165,243,252,0.4)");
      grad.addColorStop(1, "rgba(165,243,252,0)");
      gx.fillStyle = grad;
      gx.fillRect(0, 0, 64, 64);
      return g;
    })();

    const buildBase = () => {
      const b = document.createElement("canvas");
      b.width = Math.round(size * dpr);
      b.height = Math.round(size * dpr);
      const g = b.getContext("2d");
      g.scale(dpr, dpr);
      const mid = size / 2;
      const r = size * 0.36;
      const atm = g.createRadialGradient(mid, mid, r * 0.96, mid, mid, r * 1.25);
      atm.addColorStop(0, "rgba(120,110,255,0.5)");
      atm.addColorStop(1, "rgba(120,110,255,0)");
      g.fillStyle = atm;
      g.beginPath();
      g.arc(mid, mid, r * 1.25, 0, TAU);
      g.fill();
      const body = g.createRadialGradient(mid - r * 0.35, mid - r * 0.4, r * 0.1, mid, mid, r);
      body.addColorStop(0, "rgba(88,66,170,0.6)");
      body.addColorStop(0.6, "rgba(34,30,70,0.8)");
      body.addColorStop(1, "rgba(14,16,30,0.92)");
      g.fillStyle = body;
      g.beginPath();
      g.arc(mid, mid, r, 0, TAU);
      g.fill();
      const rim = g.createRadialGradient(mid, mid, r * 0.8, mid, mid, r);
      rim.addColorStop(0, "rgba(120,150,255,0)");
      rim.addColorStop(1, "rgba(130,160,255,0.38)");
      g.fillStyle = rim;
      g.beginPath();
      g.arc(mid, mid, r, 0, TAU);
      g.fill();
      g.strokeStyle = "rgba(170,150,255,0.7)";
      g.lineWidth = 1.4;
      g.stroke();
      return b;
    };

    const proj = (x, y, z) => {
      const a = x * cr + z * sr;
      const b = -x * sr + z * cr;
      out[0] = a;
      out[1] = y * ct - b * st;
      out[2] = y * st + b * ct;
    };

    const place = (pts, h) => {
      const i = Math.max(0, Math.min(ARC_N - 1, Math.floor(h)));
      const f = Math.min(1, Math.max(0, h - i));
      const a = i * 3;
      const b = a + 3;
      proj(
        pts[a] + (pts[b] - pts[a]) * f,
        pts[a + 1] + (pts[b + 1] - pts[a + 1]) * f,
        pts[a + 2] + (pts[b + 2] - pts[a + 2]) * f
      );
      return out[2] > 0 || out[0] * out[0] + out[1] * out[1] > 1;
    };

    const ringPath = (front) => {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i <= RING_N; i++) {
        const j = (i % RING_N) * 3;
        const skip = front
          ? RING[j + 2] < 0
          : RING[j + 2] < 0 && RING[j] ** 2 + RING[j + 1] ** 2 < 1;
        if (skip) {
          pen = false;
          continue;
        }
        const X = c + RING[j] * R;
        const Y = c - RING[j + 1] * R;
        if (pen) ctx.lineTo(X, Y);
        else {
          ctx.moveTo(X, Y);
          pen = true;
        }
      }
    };

    const sprite = (X, Y, s, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(glow, X - s / 2, Y - s / 2, s, s);
    };

    const pulseRing = (pts, index, q, sc) => {
      proj(pts[index], pts[index + 1], pts[index + 2]);
      if (out[2] <= 0) return;
      ctx.beginPath();
      ctx.arc(c + out[0] * R, c - out[1] * R, 3 + q * 16 * sc, 0, TAU);
      ctx.globalAlpha = (1 - q) * 0.6;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const OCEAN = [0.1, 0.16, 0.22, 0.3];
    const LANDA = [0.4, 0.62, 0.85, 1];

    const draw = (now) => {
      if (!size || !base) return;
      const t = calm ? 0 : now - t0;
      look.x += (look.tx - look.x) * 0.05;
      look.y += (look.ty - look.y) * 0.05;

      const rot = -1.01 + t * 0.00014 + look.x * 0.3;
      const tilt = 0.42 + look.y * 0.12;
      cr = Math.cos(rot);
      sr = Math.sin(rot);
      ct = Math.cos(tilt);
      st = Math.sin(tilt);
      c = size / 2;
      R = size * 0.36;
      const sc = Math.max(0.8, size / 520);

      ctx.clearRect(0, 0, size, size);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.drawImage(base, 0, 0, size, size);

      ctx.lineWidth = 0.7;
      ctx.strokeStyle = "rgba(160,130,255,0.14)";
      ctx.beginPath();
      for (const line of GRID) {
        let pen = false;
        for (let i = 0; i < line.length; i += 3) {
          proj(line[i], line[i + 1], line[i + 2]);
          if (out[2] <= 0) {
            pen = false;
            continue;
          }
          const X = c + out[0] * R;
          const Y = c - out[1] * R;
          if (pen) ctx.lineTo(X, Y);
          else {
            ctx.moveTo(X, Y);
            pen = true;
          }
        }
      }
      ctx.stroke();

      for (let i = 0; i < DOT_N; i++) {
        proj(DX[i], DY[i], DZ[i]);
        const z = out[2];
        if (z <= 0) {
          bk[i] = -1;
          continue;
        }
        sx[i] = c + out[0] * R;
        sy[i] = c - out[1] * R;
        const lvl = Math.min(3, Math.floor(z * 4));
        bk[i] = DL[i] ? 4 + lvl : lvl;
      }
      for (let b = 0; b < 8; b++) {
        const r = (b < 4 ? 0.5 + (b % 4) * 0.1 : 0.8 + (b % 4) * 0.17) * sc * 1.05;
        ctx.beginPath();
        for (let i = 0; i < DOT_N; i++) {
          if (bk[i] !== b) continue;
          ctx.moveTo(sx[i] + r, sy[i]);
          ctx.arc(sx[i], sy[i], r, 0, TAU);
        }
        ctx.fillStyle =
          b < 4 ? `rgba(139,92,246,${OCEAN[b]})` : `rgba(236,238,248,${LANDA[b - 4]})`;
        ctx.fill();
      }

      ctx.lineWidth = 1.1;
      ringPath(false);
      ctx.strokeStyle = "rgba(139,92,246,0.25)";
      ctx.stroke();
      ringPath(true);
      ctx.strokeStyle = "rgba(190,170,255,0.55)";
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      CITIES.forEach((city, i) => {
        proj(city.v[0], city.v[1], city.v[2]);
        if (out[2] <= 0.08) return;
        const bx = c + out[0] * R;
        const by = c - out[1] * R;
        const len = city.hub
          ? 0.11 + 0.07 * Math.sin(t * 0.003 + i)
          : 0.06 + 0.04 * Math.sin(t * 0.0025 + i * 1.7);
        proj(city.v[0] * (1 + len), city.v[1] * (1 + len), city.v[2] * (1 + len));
        const grad = ctx.createLinearGradient(bx, by, c + out[0] * R, c - out[1] * R);
        grad.addColorStop(0, city.hub ? "rgba(200,245,66,0.9)" : "rgba(165,243,252,0.8)");
        grad.addColorStop(1, "rgba(165,243,252,0)");
        ctx.strokeStyle = grad;
        ctx.globalAlpha = 1;
        ctx.lineWidth = (city.hub ? 2 : 1.4) * sc;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(c + out[0] * R, c - out[1] * R);
        ctx.stroke();
      });

      ROUTES.forEach((r) => {
        const p = ((t + r.offset) % r.cycle) / r.cycle;
        const g = Math.min(1, p / 0.45);
        const head = (1 - (1 - g) ** 3) * ARC_N;
        const q = Math.max(0, (p - 0.7) / 0.3);
        const tail = q * q * ARC_N;
        const span = head - tail;
        if (span < 1) return;
        const life = p < 0.7 ? 1 : 1 - q * 0.5;

        for (let n = 0; n <= SAMPLES; n++) {
          const vis = place(r.pts, tail + (span * n) / SAMPLES);
          PX[n] = c + out[0] * R;
          PY[n] = c - out[1] * R;
          PV[n] = vis ? 1 : 0;
        }

        ctx.strokeStyle = "rgb(165,243,252)";
        for (let s = 0; s < SEG; s++) {
          const f = (s + 1) / SEG;
          ctx.beginPath();
          let pen = false;
          for (let n = s * 4; n <= s * 4 + 4; n++) {
            if (!PV[n]) {
              pen = false;
              continue;
            }
            if (pen) ctx.lineTo(PX[n], PY[n]);
            else {
              ctx.moveTo(PX[n], PY[n]);
              pen = true;
            }
          }
          ctx.globalAlpha = life * (0.12 + 0.88 * f ** 1.8);
          ctx.lineWidth = (0.7 + 1.3 * f) * sc;
          ctx.stroke();
          if (s >= SEG - 4) {
            ctx.globalAlpha = life * 0.14 * f;
            ctx.lineWidth = 5 * sc;
            ctx.stroke();
          }
        }

        if (PV[SAMPLES] && p < 0.7) {
          sprite(PX[SAMPLES], PY[SAMPLES], 26 * sc, 0.9);
          sprite(PX[SAMPLES], PY[SAMPLES], 9 * sc, 1);
        }

        ctx.strokeStyle = "rgb(165,243,252)";
        if (p < 0.2) pulseRing(r.pts, 0, p / 0.2, sc);
        if (p > 0.4 && p < 0.6) pulseRing(r.pts, ARC_N * 3, (p - 0.4) / 0.2, sc);
      });
      ctx.globalAlpha = 1;

      const si = ((t * 0.00006) % 1) * RING_N;
      const i0 = Math.floor(si) % RING_N;
      const i1 = (i0 + 1) % RING_N;
      const f = si - Math.floor(si);
      const rx = RING[i0 * 3] + (RING[i1 * 3] - RING[i0 * 3]) * f;
      const ry = RING[i0 * 3 + 1] + (RING[i1 * 3 + 1] - RING[i0 * 3 + 1]) * f;
      const rz = RING[i0 * 3 + 2] + (RING[i1 * 3 + 2] - RING[i0 * 3 + 2]) * f;
      const hidden = rz < 0 && rx * rx + ry * ry < 1;
      if (!hidden) sprite(c + rx * R, c - ry * R, 26 * sc, rz < 0 ? 0.5 : 1);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      if (!hidden) {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(c + rx * R, c - ry * R, 2.4, 0, TAU);
        ctx.fill();
      }

      ctx.font = `600 ${Math.max(9, size * 0.022)}px Inter, sans-serif`;
      CITIES.forEach((city, i) => {
        proj(city.v[0], city.v[1], city.v[2]);
        const z = out[2];
        if (z <= 0.05) return;
        const X = c + out[0] * R;
        const Y = c - out[1] * R;
        if (city.hub) {
          const pulse = ((t / 1000 + i * 0.35) % 1.6) / 1.6;
          ctx.beginPath();
          ctx.arc(X, Y, 3 + pulse * 15 * sc, 0, TAU);
          ctx.globalAlpha = (1 - pulse) * 0.6;
          ctx.strokeStyle = "#c8f542";
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#c8f542";
        ctx.beginPath();
        ctx.arc(X, Y, city.hub ? 3.6 * sc : 2.2, 0, TAU);
        ctx.fill();
        if (city.hub && z > 0.3) {
          ctx.globalAlpha = Math.min(1, (z - 0.3) * 2.5);
          ctx.fillStyle = "#eceef8";
          ctx.fillText(city.name.toUpperCase(), X + 8, Y + 3.5);
          ctx.globalAlpha = 1;
        }
      });
    };

    const loop = (now) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const sync = () => {
      if (!visible || document.hidden || calm) return stop();
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const resize = () => {
      size = canvas.clientWidth;
      if (!size) return;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      base = buildBase();
      if (calm) draw(performance.now());
    };

    const move = (e) => {
      look.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      look.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    if (!calm) window.addEventListener("mousemove", move, { passive: true });

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("mousemove", move);
    };
  }, [calm]);

  return <canvas ref={ref} className="relative h-full w-full" />;
}