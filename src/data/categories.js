const photo = (name) => `/images/categories/${name}.jpg`;

export const categories = [
  { id: "smartphones", name: "Smartphones", image: photo("smartphones") },
  { id: "laptops", name: "Laptops", image: photo("laptops") },
  { id: "audio", name: "Headphones & Audio", image: photo("audio") },
  { id: "smartwatches", name: "Smart Watches", image: photo("smartwatches") },
  { id: "cameras", name: "Cameras", image: photo("cameras") },
  { id: "gaming", name: "Gaming", image: photo("gaming") },
  { id: "tvs", name: "TVs & Displays", image: photo("tvs") },
  { id: "tablets", name: "Tablets", image: photo("tablets") },
  { id: "accessories", name: "Accessories", image: photo("accessories") },
  { id: "smart-home", name: "Smart Home", image: photo("smart-home") },
];