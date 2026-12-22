import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { FiArrowRight, FiArrowUp } from "react-icons/fi";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { categories } from "../../data/categories";
import Logo from "./logo";

const socials = [
  { icon: FaFacebookF, label: "Facebook" },
  { icon: FaInstagram, label: "Instagram" },
  { icon: FaXTwitter, label: "X" },
  { icon: FaYoutube, label: "YouTube" },
  { icon: FaLinkedinIn, label: "LinkedIn" },
];

const supportLinks = [
  { to: "/about", key: "nav.about" },
  { to: "/contact", key: "nav.contact" },
  { to: "/wishlist", key: "nav.wishlist" },
  { to: "/dashboard", key: "footer.myAccount" },
  { to: "/dashboard/orders", key: "nav.orders" },
];

/* ---------- signal peaks ---------- */

const COLS = 480;
const COLORS = ["139,92,246", "34,211,238", "200,245,66"];
const LEVELS = [0.3, 0.5, 0.75, 1];

// [position, height, width] of each peak, as fractions of the canvas
const PEAKS = [
  [0.16, 0.24, 0.07],
  [0.37, 0.56, 0.05],
  [0.5, 0.92, 0.045],
  [0.6, 0.68, 0.035],
  [0.73, 0.44, 0.06],
  [0.89, 0.2, 0.06],
];

const socialUrls = {
  facebook: "https://www.facebook.com",
  instagram: "https://www.instagram.com",
  twitter: "https://x.com",
  x: "https://x.com",
  youtube: "https://www.youtube.com",
  linkedin: "https://www.linkedin.com",
};

function Peaks() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -999, y: -999 };
    const col = new Float32Array(COLS);
    let w = 0;
    let h = 0;
    let raf = 0;
    let groups = [];
    let visible = false;

    // height of the landscape at each column, gently breathing over time
    const fillCols = (time) => {
      for (let i = 0; i < COLS; i++) {
        const x = i / (COLS - 1);
        let m = 0.06;
        for (let k = 0; k < PEAKS.length; k++) {
          const [p, ph, pw] = PEAKS[k];
          const breathe = calm ? 1 : 1 + 0.07 * Math.sin(time / 1400 + k * 1.7);
          const v = ph * breathe * Math.exp(-(((x - p) / pw) ** 2) / 2);
          if (v > m) m = v;
        }
        col[i] = m;
      }
    };

    const build = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      groups = COLORS.flatMap((c) =>
        LEVELS.map((a) => ({ style: `rgba(${c},${a})`, list: [] }))
      );

      const n = Math.min(7000, Math.floor(w * 5.5));
      for (let i = 0; i < n; i++) {
        const xn = Math.random();
        const spray = Math.random() < 0.06;
        const surface = !spray && Math.random() < 0.45;
        const depth = spray
          ? 1 + Math.random() * 0.45
          : surface
            ? 0.88 + Math.random() * 0.12
            : Math.random() ** 0.8;
        const tone = xn + (Math.random() - 0.5) * 0.14;
        const colorIdx = tone < 0.42 ? 0 : tone < 0.6 ? 1 : 2;
        const level = spray ? 0 : surface ? 3 : Math.min(2, Math.floor(depth * 3));

        groups[colorIdx * LEVELS.length + level].list.push({
          ci: Math.min(COLS - 1, Math.floor(xn * (COLS - 1))),
          depth,
          hx: xn * w + (Math.random() - 0.5) * 10,
          jy: (Math.random() - 0.5) * 10,
          x: xn * w,
          y: h + Math.random() * 60,
          s: spray ? 1 : 1.7,
          ph: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = (time) => {
      if (!w || !h) return;
      fillCols(time);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (const g of groups) {
        ctx.beginPath();
        for (const d of g.list) {
          let tx = d.hx;
          let ty =
            h -
            col[d.ci] * h * d.depth +
            d.jy +
            (calm ? 0 : Math.sin(time / 900 + d.ph) * 2.5);

          const dx = tx - mouse.x;
          const dy = ty - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 90 && dist > 0) {
            const push = (90 - dist) / dist;
            tx += dx * push;
            ty += dy * push;
          }

          d.x = calm ? tx : d.x + (tx - d.x) * 0.1;
          d.y = calm ? ty : d.y + (ty - d.y) * 0.1;
          ctx.rect(d.x, d.y, d.s, d.s);
        }
        ctx.fillStyle = g.style;
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (time) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !document.hidden && !calm) raf = requestAnimationFrame(loop);
    };

    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    const resize = new ResizeObserver(() => {
      build();
      if (calm) draw(0);
    });
    resize.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      window.removeEventListener("mousemove", move);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none relative z-0 block h-72 w-full sm:h-96"
    />
  );
}

/* ---------- brand wordmark, in front of the dots ---------- */

function Wordmark() {
  const boxRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const el = textRef.current;

    const fit = () => {
      if (!box || !el || !box.clientWidth) return;
      el.style.fontSize = "100px";
      const natural = el.getBoundingClientRect().width;
      if (natural) el.style.fontSize = `${(100 * box.clientWidth * 0.98) / natural}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 pb-5 sm:px-5"
    >
      <div ref={boxRef} className="text-center">
        <span
          ref={textRef}
          className="inline-block select-none whitespace-nowrap bg-clip-text font-heading font-extrabold leading-none tracking-tight text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--color-text), color-mix(in srgb, var(--color-text) 60%, var(--color-bg)))",
            filter:
              "drop-shadow(0 0 28px color-mix(in srgb, var(--color-primary) 45%, transparent))",
          }}
        >
          SHOP-MART
        </span>
      </div>
    </div>
  );
}

/* ---------- footer ---------- */

const heading = "mb-5 text-xs font-semibold uppercase tracking-widest text-muted";
const linkClass = "text-sm text-text/80 transition-colors hover:text-accent";

export default function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error(t("footer.invalidEmail"));
      return;
    }
    toast.success(t("footer.subscribed"));
    setEmail("");
  };

  return (
    <footer className="relative mt-12 sm:mt-24 overflow-hidden border-t border-border bg-bg">
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 sm:pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[2fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo className="text-3xl" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {t("footer.about")}
            </p>

            <form
              onSubmit={subscribe}
              noValidate
              className="mt-6 flex max-w-xs items-center border-b border-border transition-colors focus-within:border-accent"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("footer.emailPlaceholder")}
                aria-label={t("footer.emailPlaceholder")}
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-muted/60"
              />
              <button
                type="submit"
                aria-label={t("footer.subscribe")}
                className="p-2 text-accent"
              >
                <FiArrowRight />
              </button>
            </form>

            <div className="mt-6 flex gap-5">
              {socials.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href={socialUrls[label.toLowerCase().split(" ")[0]]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="text-muted transition hover:-translate-y-1 hover:text-accent"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className={heading}>{t("footer.shopTitle")}</h4>
            <ul className="space-y-3">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.id}`} className={linkClass}>
                    {t(`categories.${c.id}`, { defaultValue: c.name })}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className={heading}>{t("footer.supportTitle")}</h4>
            <ul className="space-y-3">
              {supportLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {t(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className={heading}>{t("footer.contactTitle")}</h4>
            <ul className="space-y-3 text-sm text-text/80">
              <li>221 Market Street, London</li>
              <li>
                <a href="tel:+15550142200" className={linkClass}>
                  +1 (555) 014-2200
                </a>
              </li>
              <li>
                <a href="mailto:hello@shop-mart.com" className={linkClass}>
                  hello@shop-mart.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
          <p>
            © {new Date().getFullYear()} Shop-Mart. {t("footer.rights")}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="tap flex items-center gap-2 hover:text-accent"
          >
            {t("footer.backToTop")} <FiArrowUp />
          </button>
        </div>
      </div>

      {/* signal peaks behind the brand name */}
      <div className="relative mt-4">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_at_50%_100%,color-mix(in_srgb,var(--color-primary)_30%,transparent),transparent_70%)]"
        />
        <Peaks />
        <Wordmark />
      </div>
    </footer>
  );
}