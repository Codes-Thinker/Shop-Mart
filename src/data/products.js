import i18n from "../i18n";
import { moreProducts } from "./moreproducts";
import { categories } from "./categories";

const shot = (name) => `/images/products/${name}.jpg`;

const p = (
  id,
  name,
  category,
  brand,
  price,
  oldPrice,
  rating,
  reviews,
  badge,
  description,
  extra = {}
) => ({
  id,
  name,
  category,
  brand,
  brandSlug: brand.toLowerCase().replace(/\s+/g, "-"),
  price,
  oldPrice,
  rating,
  reviews,
  badge,
  description,
  image: shot(`${id}-1`),
  hoverImage: shot(`${id}-2`),
  inStock: true,
  featured: false,
  isNew: false,
  ...extra,
});

export const products = [
  p("nova-x1-pro", "Galaxy S24 Ultra", "smartphones", "Samsung", 799, 899, 4.8, 1240, "Sale",
    "6.8-inch AMOLED display, 200MP camera and all-day battery with fast charging.",
    { featured: true }),
  p("aero-book-15", "XPS 15 Laptop", "laptops", "Dell", 1199, null, 4.7, 860, null,
    "15-inch OLED display, 16GB RAM and 1TB SSD in a slim aluminium body.",
    { featured: true }),
  p("pulse-anc-headphones", "WH-1000XM5 Wireless Headphones", "audio", "Sony", 249, 299, 4.9, 2310, "Sale",
    "Industry-leading noise cancelling, 30-hour battery and studio-grade sound.",
    { featured: true }),
  p("orbit-watch-s2", "Watch Series 9", "smartwatches", "Apple", 199, null, 4.5, 720, "New",
    "Health tracking, GPS and a bright always-on display.",
    { isNew: true, featured: true }),
  p("lumen-mirrorless-24", "Z50 II Mirrorless Camera", "cameras", "Nikon", 1099, null, 4.8, 410, null,
    "20MP sensor, 4K video and fast autofocus with a kit lens."),
  p("vortex-console", "PlayStation 5 Console", "gaming", "PlayStation", 499, null, 4.9, 3150, "Hot",
    "4K gaming up to 120fps with an ultra-fast SSD and the DualSense controller.",
    { featured: true }),
  p("vision-oled-55", '55" OLED C3 4K TV', "tvs", "LG", 899, 1099, 4.7, 980, "Sale",
    "Perfect blacks, a 120Hz panel and a built-in smart platform."),
  p("slate-tab-11", "iPad Air 11-inch", "tablets", "Apple", 449, null, 4.6, 540, "New",
    "11-inch display, Apple Pencil support and all-day battery.",
    { isNew: true }),
  p("zen-keyboard", "BlackWidow V4 Keyboard", "accessories", "Razer", 109, null, 4.7, 1890, null,
    "Mechanical switches, RGB lighting and a wireless mode.",
    { inStock: false }),
  p("echo-hub", "Echo Dot Smart Speaker", "smart-home", "Amazon", 89, null, 4.4, 670, "New",
    "Voice assistant, rich sound and smart home control in one.",
    { isNew: true }),
  p("aero-book-air-13", "MacBook Air 13-inch", "laptops", "Apple", 999, 1099, 4.6, 520, "Sale",
    "Ultra-light 13-inch laptop with up to 18 hours of battery life."),
  p("pulse-buds-mini", "Galaxy Buds2 Pro", "audio", "Samsung", 79, 99, 4.5, 1470, "Sale",
    "Compact true wireless earbuds with active noise cancelling."),
];

products.push(...moreProducts);

export const baseProducts = [...products];
const baseCategories = [...categories];
const listeners = [];
const fallback = shot("zen-keyboard-1");

const read = (key, empty) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? empty;
  } catch {
    return empty;
  }
};

const complete = (item) => ({
  ...item,
  brandSlug: item.brand.toLowerCase().replace(/\s+/g, "-"),
  oldPrice: null,
  rating: 0,
  reviews: 0,
  badge: null,
  description: item.description || `${item.name} by ${item.brand}.`,
  image: item.image || baseCategories.find((c) => c.id === item.category)?.image || fallback,
  hoverImage: item.hoverImage || null,
  inStock: true,
  featured: false,
  isNew: true,
  added: true,
});

export const syncCatalog = () => {
  const removed = read("sm_admin_removed", []);
  const stock = read("sm_admin_stock", {});
  const list = [...read("sm_admin_added", []).map(complete), ...baseProducts]
    .filter((item) => !removed.includes(item.id))
    .map((item) => (item.id in stock ? { ...item, inStock: stock[item.id] } : item));
  const moves = read("sm_admin_moves", {});
  list.forEach((item, n) => {
    if (moves[item.id]) list[n] = { ...item, category: moves[item.id] };
  });
  products.splice(0, products.length, ...list);

  const info = read("sm_admin_category_info", {});
  const removedCats = read("sm_admin_removed_categories", []);
  const baseIds = baseCategories.map((c) => c.id);
  const extra = read("sm_admin_categories", [])
    .filter((id) => !baseIds.includes(id))
    .map((id) => ({
      id,
      name: id.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      image: list.find((item) => item.category === id)?.image || fallback,
    }));
  const next = [...baseCategories, ...extra]
    .filter((c) => !removedCats.includes(c.id) || list.some((item) => item.category === c.id))
    .map((c) => ({ ...c, name: info[c.id]?.name || c.name, image: info[c.id]?.image || c.image }));
  categories.splice(0, categories.length, ...next);
  Object.entries(info).forEach(([id, value]) => {
    if (!value.name) return;
    ["en", "fr"].forEach((lng) => i18n.addResource(lng, "translation", `categories.${id}`, value.name));
  });
  listeners.forEach((run) => run());
};

export const onCatalog = (run) => {
  listeners.push(run);
  run();
};

syncCatalog();
window.addEventListener("storage", syncCatalog);

export default products;