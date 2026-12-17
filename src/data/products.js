import { moreProducts } from "./moreproducts";

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?fm=jpg&q=80&w=1000&auto=format&fit=crop`;

const imgs = {
  "nova-x1-pro": ["1663551419713-c4bc4052425f", "1523206489230-c012c64b2b48"],
  "aero-book-15": ["1531297484001-80022131f5a1", "1525547719571-a2d4ac8945e2"],
  "pulse-anc-headphones": ["1505740420928-5e560c06d30e", "1618366712010-f4ae9c647dcb"],
  "orbit-watch-s2": ["1579586337278-3befd40fd17a", "1580477371194-4593e3c7c6cf"],
  "lumen-mirrorless-24": ["1486492440844-ebc195542a40", "1654588832315-0a34f9267b1c"],
  "vortex-console": ["1697206791722-064af2d4eb25", "1655560378428-7605bda51749"],
  "vision-oled-55": ["1596320378136-c6a182f7d0b3", "1627419401803-ae72500f65cd"],
  "slate-tab-11": ["1593108409123-2f064dc2397f", "1764664281874-95ebc77286a0"],
  "zen-keyboard": ["1756388371476-2aff24d6fddb", "1708881333376-2c3ed6bd8cf1"],
  "echo-hub": ["1640826808046-6d4d4faa30c8", "1536571195711-1b796f9f9f7f"],
  "aero-book-air-13": ["1611186871348-b1ce696e52c9", "1541807084-5c52b6b3adef"],
  "pulse-buds-mini": ["1606220588913-b3aacb4d2f46", "1722439667098-f32094e3b1d4"],
};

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
  image: photo(imgs[id][0]),
  hoverImage: imgs[id][1] ? photo(imgs[id][1]) : null,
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

export default products;