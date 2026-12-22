import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { onCatalog, products } from "../data/products";

export const SORTS = ["featured", "price-asc", "price-desc", "rating", "newest"];

const slugOf = (brand) => brand.toLowerCase().replace(/\s+/g, "-");

export let PRICE_MIN;
export let PRICE_MAX;
export let brandList;
export let categoryCounts;

onCatalog(() => {
  const prices = products.map((p) => p.price);
  PRICE_MIN = Math.floor(Math.min(...prices) / 10) * 10;
  PRICE_MAX = Math.ceil(Math.max(...prices) / 100) * 100;
  brandList = [...new Set(products.map((p) => p.brand))].sort().map((name) => ({
    name,
    slug: slugOf(name),
    count: products.filter((p) => p.brand === name).length,
  }));
  categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
});

export default function useShopFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      category: params.get("category") || "all",
      brands: params.get("brand")?.split(",").filter(Boolean) || [],
      q: params.get("q") ?? params.get("search") ?? "",
      sort: SORTS.includes(params.get("sort")) ? params.get("sort") : "featured",
      min: Number(params.get("min")) || PRICE_MIN,
      max: Number(params.get("max")) || PRICE_MAX,
      rating: Number(params.get("rating")) || 0,
      stock: params.get("stock") === "1",
      sale: params.get("sale") === "1",
      view: params.get("view") === "list" ? "list" : "grid",
    }),
    [params]
  );

  const update = useCallback(
    (patch) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const legacy = next.get("search");
          if (legacy) {
            if (!next.get("q")) next.set("q", legacy);
            next.delete("search");
          }
          Object.entries(patch).forEach(([key, value]) => {
            if (value === null || value === undefined || value === "" || value === false) {
              next.delete(key);
            } else {
              next.set(key, value === true ? "1" : String(value));
            }
          });
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const setCategory = (id) => update({ category: id === "all" ? null : id });
  const setSort = (sort) => update({ sort: sort === "featured" ? null : sort });
  const setQuery = (q) => update({ q: q.trim() ? q : null });
  const setRating = (rating) => update({ rating: rating || null });
  const setStock = (on) => update({ stock: on });
  const setSale = (on) => update({ sale: on });
  const setView = (view) => update({ view: view === "list" ? "list" : null });
  const setPrice = (min, max) =>
    update({
      min: min <= PRICE_MIN ? null : min,
      max: max >= PRICE_MAX ? null : max,
    });

  const toggleBrand = (slug) => {
    const list = filters.brands.includes(slug)
      ? filters.brands.filter((b) => b !== slug)
      : [...filters.brands, slug];
    update({ brand: list.join(",") });
  };

  const reset = () =>
    update({
      category: null,
      brand: null,
      q: null,
      sort: null,
      min: null,
      max: null,
      rating: null,
      stock: null,
      sale: null,
    });

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();

    const list = products.filter(
      (p) =>
        (filters.category === "all" || p.category === filters.category) &&
        (!filters.brands.length || filters.brands.includes(slugOf(p.brand))) &&
        p.price >= filters.min &&
        p.price <= filters.max &&
        p.rating >= filters.rating &&
        (!filters.stock || p.inStock) &&
        (!filters.sale || (p.oldPrice && p.oldPrice > p.price)) &&
        (!q ||
          `${p.name} ${p.brand} ${p.category} ${p.description}`
            .toLowerCase()
            .includes(q))
    );

    const sorters = {
      featured: (a, b) =>
        Number(!!b.added) - Number(!!a.added) ||
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      newest: (a, b) => Number(b.isNew) - Number(a.isNew),
    };

    return [...list].sort(sorters[filters.sort]);
  }, [filters]);

  const activeCount =
    (filters.category !== "all") +
    filters.brands.length +
    (filters.min !== PRICE_MIN || filters.max !== PRICE_MAX) +
    (filters.rating > 0) +
    filters.stock +
    filters.sale +
    (filters.q.trim() !== "");

  return {
    filters,
    results,
    total: products.length,
    activeCount,
    setCategory,
    setSort,
    setQuery,
    setRating,
    setStock,
    setSale,
    setView,
    setPrice,
    toggleBrand,
    reset,
  };
}