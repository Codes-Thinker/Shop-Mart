import { useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
    FiArrowUp,
    FiMail,
    FiMapPin,
    FiPhone,
} from "react-icons/fi";
import {
    FaFacebookF,
    FaInstagram,
    FaLinkedinIn,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";
import {
    FaCcApplePay,
    FaCcMastercard,
    FaCcPaypal,
    FaCcVisa,
} from "react-icons/fa";
import { categories } from "../../data/categories";
import Logo from "./logo";
import MagneticButton from "./magneticbutton";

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

const linkClass =
    "inline-block text-sm text-muted transition-all hover:translate-x-1 hover:text-accent";

export default function Footer() {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const wordmarkRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: wordmarkRef,
        offset: ["start end", "end end"],
    });
    const clip = useTransform(
        scrollYProgress,
        [0, 1],
        ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]
    );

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
        <footer className="relative mt-24 overflow-hidden border-t border-border bg-surface/40">
            <div className="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full bg-primary/20 blur-[120px]" />
            <div className="pointer-events-none absolute -right-20 top-1/2 h-72 w-72 rounded-full bg-glow/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="py-16">
                    <div
                        className="animate-gradient rounded-3xl bg-linear-to-r from-primary via-glow to-accent p-px"
                        style={{ backgroundSize: "300% 300%" }}
                    >
                        <div className="flex flex-col items-center justify-between gap-8 rounded-3xl bg-bg px-6 py-10 sm:px-10 lg:flex-row">
                            <div className="max-w-md text-center lg:text-left">
                                <h3 className="font-heading text-2xl font-bold sm:text-3xl">
                                    {t("footer.newsletterTitle")}
                                </h3>
                                <p className="mt-2 text-muted">{t("footer.newsletterText")}</p>
                            </div>

                            <form
                                onSubmit={subscribe}
                                className="flex w-full max-w-md items-center gap-2 rounded-full border border-border bg-surface p-1.5 transition-colors focus-within:border-accent"
                            >
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t("footer.emailPlaceholder")}
                                    className="min-w-0 flex-1 rounded-full bg-transparent px-4 text-sm outline-none placeholder:text-muted/60 [&:-webkit-autofill]:rounded-full [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_var(--color-surface)] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-text)]"
                                />
                                <button
                                    type="submit"
                                    className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:brightness-110"
                                >
                                    {t("footer.subscribe")}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="grid gap-10 border-t border-border py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    <div>
                        <Logo className="text-3xl" />
                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                            {t("footer.about")}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {socials.map(({ icon: Icon, label }) => (
                                <MagneticButton key={label}>
                                    <a
                                        href="#"
                                        aria-label={label}
                                        className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-accent hover:bg-accent hover:text-bg"
                                    >
                                        <Icon size={15} />
                                    </a>
                                </MagneticButton>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="mb-5 font-heading text-sm font-bold uppercase tracking-widest">
                            {t("footer.shopTitle")}
                        </h4>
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
                        <h4 className="mb-5 font-heading text-sm font-bold uppercase tracking-widest">
                            {t("footer.supportTitle")}
                        </h4>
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

                    <div>
                        <h4 className="mb-5 font-heading text-sm font-bold uppercase tracking-widest">
                            {t("footer.contactTitle")}
                        </h4>
                        <ul className="space-y-4 text-sm text-muted">
                            <li className="flex items-start gap-3">
                                <FiMapPin className="mt-0.5 shrink-0 text-accent" />
                                123 Tech Street, Silicon City
                            </li>
                            <li className="flex items-center gap-3">
                                <FiPhone className="shrink-0 text-accent" />
                                +1 (555) 123-4567
                            </li>
                            <li className="flex items-center gap-3">
                                <FiMail className="shrink-0 text-accent" />
                                hello@shop-mart.com
                            </li>
                        </ul>
                    </div>
                </div>

                <div
                    ref={wordmarkRef}
                    className="relative select-none overflow-hidden text-center font-heading text-[17vw] font-extrabold leading-none"
                >
                    <span
                        className="block text-transparent"
                        style={{ WebkitTextStroke: "1px var(--color-border)" }}
                    >
                        SHOP-MART
                    </span>
                    <motion.span
                        aria-hidden
                        style={{ clipPath: clip }}
                        className="absolute inset-0 block bg-linear-to-r from-primary via-glow to-accent bg-clip-text text-transparent"
                    >
                        SHOP-MART
                    </motion.span>
                </div>

                <div className="flex flex-col items-center justify-between gap-4 border-t border-border py-6 sm:flex-row">
                    <p className="text-sm text-muted">
                        © {new Date().getFullYear()} Shop-Mart. {t("footer.rights")}
                    </p>

                    <div className="flex items-center gap-3 text-3xl text-muted">
                        <FaCcVisa />
                        <FaCcMastercard />
                        <FaCcPaypal />
                        <FaCcApplePay />
                    </div>

                    <MagneticButton>
                        <button
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
                        >
                            {t("footer.backToTop")}
                            <FiArrowUp size={14} />
                        </button>
                    </MagneticButton>
                </div>
            </div>
        </footer>
    );
}