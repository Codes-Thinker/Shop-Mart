const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?fm=jpg&q=70&w=800&auto=format&fit=crop`;

export const categories = [
  { id: "smartphones", name: "Smartphones", image: photo("1663551419713-c4bc4052425f") },
  { id: "laptops", name: "Laptops", image: photo("1771014817844-327a14245bd1") },
  { id: "audio", name: "Headphones & Audio", image: photo("1761005654036-ffe7410d5d2a") },
  { id: "smartwatches", name: "Smart Watches", image: photo("1579586337278-3befd40fd17a") },
  { id: "cameras", name: "Cameras", image: photo("1486492440844-ebc195542a40") },
  { id: "gaming", name: "Gaming", image: photo("1697206791722-064af2d4eb25") },
  { id: "tvs", name: "TVs & Displays", image: photo("1596320378136-c6a182f7d0b3") },
  { id: "tablets", name: "Tablets", image: photo("1593108409123-2f064dc2397f") },
  { id: "accessories", name: "Accessories", image: photo("1756388371476-2aff24d6fddb") },
  { id: "smart-home", name: "Smart Home", image: photo("1640826808046-6d4d4faa30c8") },
];