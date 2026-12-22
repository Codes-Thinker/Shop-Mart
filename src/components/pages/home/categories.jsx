import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowRight } from "react-icons/fi";
import { categories } from "../../../data/categories";
import { products } from "../../../data/products";

export default function Categories() {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:py-20 sm:px-6 lg:px-8"
    >
      <h2 className="mb-8 sm:mb-12 font-heading text-3xl font-bold sm:text-4xl">
        {t("home.categories.title", { defaultValue: "Shop by category" })}
      </h2>

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:h-[460px] lg:gap-4 lg:overflow-visible lg:pb-0">
        {categories.map((c, i) => {
          const open = active === i;
          const name = t(`categories.${c.id}`, { defaultValue: c.name });
          const count = products.filter((p) => p.category === c.id).length;

          return (
            <Link
              key={c.id}
              to={`/shop?category=${c.id}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-cursor-text={t("home.categories.view", {
                defaultValue: "View",
              })}
              style={{ flexGrow: open ? 5 : 1 }}
              className="relative h-72 w-56 shrink-0 snap-start overflow-hidden rounded-3xl border border-border bg-linear-to-br from-primary/30 to-surface-2 transition-[flex-grow] duration-700 lg:h-full lg:w-auto lg:min-w-0 lg:shrink lg:basis-0"
            >
              <img loading="lazy" decoding="async"
                src={c.image}
                alt=""
                onError={(e) => (e.target.style.display = "none")}
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                  open ? "lg:scale-110" : ""
                }`}
              />
              <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/40 to-transparent" />

              <span
                aria-hidden
                className={`absolute bottom-5 left-1/2 hidden -translate-x-1/2 rotate-180 whitespace-nowrap font-heading text-lg font-bold transition-opacity duration-300 [writing-mode:vertical-rl] lg:block ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              >
                {name}
              </span>

              <div
                className={`absolute inset-x-0 bottom-0 p-5 transition-opacity duration-500 ${
                  open ? "lg:opacity-100 lg:delay-300" : "lg:opacity-0"
                }`}
              >
                <h3 className="font-heading text-xl font-bold lg:whitespace-nowrap lg:text-2xl">
                  {name}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {t("home.categories.count", {
                    count,
                    defaultValue_one: "{{count}} product",
                    defaultValue_other: "{{count}} products",
                  })}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent">
                  {t("home.categories.explore", { defaultValue: "Explore" })}
                  <FiArrowRight />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}