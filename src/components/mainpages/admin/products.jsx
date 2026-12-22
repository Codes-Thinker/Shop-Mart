import { Link } from "react-router";
import { ADMIN_PATH } from "../../../routes/adminpath";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiBox, FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";
import { getOrders, productStats } from "../../../data/admindata";
import { categories } from "../../../data/categories";
import { baseProducts, syncCatalog } from "../../../data/products";
import { Switch, fmtMoney } from "../../pages/admin/ui";
import DataTable, { FormModal, RemoveButton, primary, useStored } from "../../pages/admin/datatable";

export default function AdminProducts() {
  const base = useMemo(() => productStats(getOrders(), baseProducts), []);
  const [stock, setStock] = useStored("sm_admin_stock", {});
  const [added, setAdded] = useStored("sm_admin_added", []);
  const [removed, setRemoved] = useStored("sm_admin_removed", []);
  const [extra, setExtra] = useStored("sm_admin_categories", []);
  const [modal, setModal] = useState(null);

  useEffect(() => syncCatalog(), [stock, added, removed, extra]);

  let moves = {};
  try {
    moves = JSON.parse(localStorage.getItem("sm_admin_moves")) || {};
  } catch {
    moves = {};
  }
  const rows = [...added.map((product) => ({ product, units: 0, revenue: 0 })), ...base]
    .filter((r) => !removed.includes(r.product.id))
    .map((r) => (moves[r.product.id] ? { ...r, product: { ...r.product, category: moves[r.product.id] } } : r));
  const cats = [...new Set([...rows.map((r) => r.product.category), ...extra])].sort();
  const inStock = (p) => stock[p.id] ?? p.inStock !== false;
  const name = (c) => categories.find((x) => x.id === c)?.name || c.replace(/-/g, " ");
  const revenue = rows.reduce((n, r) => n + r.revenue, 0);
  const available = rows.filter((r) => inStock(r.product)).length;

  const addProduct = (v) => {
    setAdded([{ ...v, id: `new-${Date.now()}`, price: Number(v.price) }, ...added]);
    toast.success(`${v.name} added`);
  };
  const addCategory = (v) => {
    const slug = v.category.trim().toLowerCase().replace(/\s+/g, "-");
    if (!slug || cats.includes(slug)) return toast.error("Enter a new category name");
    setExtra([...extra, slug]);
    toast.success("Category added");
  };

  const forms = {
    product: {
      title: "Add product",
      onSave: addProduct,
      fields: [
        { name: "name", label: "Name" },
        { name: "brand", label: "Brand" },
        { name: "category", label: "Category", options: cats },
        { name: "price", label: "Price ($)", type: "number", min: 1, step: "0.01" },
        { name: "image", label: "Image URL (optional)", type: "url" },
      ],
    },
    category: { title: "Add category", onSave: addCategory, fields: [{ name: "category", label: "Category name" }] },
  };

  const columns = [
    ["Product", ({ product: p }) => (
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-2">
          {p.image && <img src={p.image} alt="" loading="lazy" onError={(e) => (e.target.style.display = "none")} className="h-full w-full object-cover" />}
        </div>
        <div><p><Link to={`${ADMIN_PATH}/products/${p.id}`} className="font-semibold hover:text-accent hover:underline">{p.name}</Link></p><p className="text-xs text-muted">{p.brand}</p></div>
      </div>
    )],
    ["Category", (r) => <span className="rounded-full bg-surface-2 px-3 py-1 text-xs capitalize">{name(r.product.category)}</span>],
    ["Price", (r) => fmtMoney(r.product.price)],
    ["Sold", (r) => r.units],
    ["Revenue", (r) => <span className="font-semibold text-accent">{fmtMoney(r.revenue)}</span>],
    ["In stock", ({ product: p }) => (
      <Switch on={inStock(p)} onChange={() => setStock({ ...stock, [p.id]: !inStock(p) })} label={`Stock for ${p.name}`} />
    )],
    ["Actions", ({ product: p }) => (
      <RemoveButton label={`Remove ${p.name}`} onConfirm={() => { setRemoved([...removed, p.id]); toast.success(`${p.name} removed`); }} />
    )],
  ];

  return (
    <>
      <DataTable
        title="Products"
        text={`${cats.length} categories, ${fmtMoney(revenue)} total revenue`}
        actions={() => (
          <>
            <Link to={`${ADMIN_PATH}/categories`} className="inline-flex h-12 items-center rounded-full border border-border px-6 text-sm font-semibold hover:border-accent">Categories</Link>
            <Link to={`${ADMIN_PATH}/products/new`} className={`${primary} inline-flex items-center`}>+ Product</Link>
          </>
        )}
        cards={[
          { label: "All products", count: rows.length, tone: "sky", icon: FiBox },
          { label: "In stock", count: available, key: "stock", value: "in", tone: "emerald", icon: FiCheckCircle },
          { label: "Sold out", count: rows.length - available, key: "stock", value: "out", tone: "rose", icon: FiXCircle },
          { label: "Not sold yet", count: rows.filter((r) => !r.units).length, key: "sales", value: "none", tone: "amber", icon: FiClock },
        ]}
        rows={rows}
        columns={columns}
        rowKey={(r) => r.product.id}
        search={(r) => `${r.product.name} ${r.product.brand}`}
        placeholder="Search products or brands"
        filters={[
          { key: "cat", label: "Category", options: cats.map((c) => [c, name(c)]), test: (r, v) => r.product.category === v },
          { key: "stock", label: "Stock", options: [["in", "In stock"], ["out", "Sold out"]], test: (r, v) => inStock(r.product) === (v === "in") },
          { key: "sales", label: "Sales", options: [["sold", "Has sales"], ["none", "Not sold yet"]], test: (r, v) => r.units > 0 === (v === "sold") },
        ]}
        sorts={[
          ["Top revenue", (a, b) => b.revenue - a.revenue],
          ["Most sold", (a, b) => b.units - a.units],
          ["Price: high", (a, b) => b.product.price - a.product.price],
          ["Price: low", (a, b) => a.product.price - b.product.price],
        ]}
      />
      {modal && <FormModal key={modal} {...forms[modal]} onClose={() => setModal(null)} />}
    </>
  );
}