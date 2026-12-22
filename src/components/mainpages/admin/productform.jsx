import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { categories } from "../../../data/categories";
import { syncCatalog } from "../../../data/products";
import { ADMIN_PATH } from "../../../routes/adminpath";

const field = "w-full rounded-2xl border border-border bg-surface px-4 py-3 outline-none focus:border-accent";
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const slug = (v) => v.trim().toLowerCase().replace(/\s+/g, "-");

export default function ProductForm() {
  const navigate = useNavigate();
  const [image, setImage] = useState("");
  const [newCategory, setNewCategory] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    const category = slug(v.newCategory) || v.category;
    const specs = v.specs.split("\n").map((l) => l.split(":")).filter((p) => p.length > 1).map(([k, ...rest]) => [k.trim(), rest.join(":").trim()]);
    const extra = read("sm_admin_categories");
    if (!categories.some((c) => c.id === category) && !extra.includes(category)) write("sm_admin_categories", [...extra, category]);
    write("sm_admin_added", [{ id: `new-${Date.now()}`, name: v.name.trim(), brand: v.brand.trim(), category, price: Number(v.price), image: v.image, hoverImage: v.hoverImage, description: v.description.trim(), specs }, ...read("sm_admin_added")]);
    syncCatalog();
    toast.success(`${v.name} added`);
    navigate(`${ADMIN_PATH}/products`);
  };

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-3xl gap-4 rounded-3xl border border-border bg-surface/60 p-5 sm:grid-cols-2">
      <h1 className="text-3xl font-extrabold sm:col-span-2">Add product</h1>
      <input name="name" required placeholder="Name" className={field} />
      <input name="brand" required placeholder="Brand" className={field} />
      <select name="category" required={!newCategory.trim()} defaultValue="" className={field}>
        <option value="" disabled>Choose category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input name="newCategory" onChange={(e) => setNewCategory(e.target.value)} placeholder="Or type a new category" className={field} />
      <input name="price" type="number" min="1" step="0.01" required placeholder="Price ($)" className={field} />
      <input name="image" type="url" placeholder="Main image URL" onChange={(e) => setImage(e.target.value)} className={field} />
      <input name="hoverImage" type="url" placeholder="Hover image URL" className={field} />
      {image && <img src={image} alt="Preview" className="h-28 w-28 rounded-2xl object-cover" />}
      <textarea name="description" rows="3" placeholder="Description" className={`${field} sm:col-span-2`} />
      <textarea name="specs" rows="5" placeholder={"One spec per line, e.g.\nmemory: 8GB\nbattery: 5000 mAh"} className={`${field} sm:col-span-2`} />
      <button type="submit" className="rounded-full bg-accent px-6 py-3 font-semibold text-bg transition hover:brightness-110 sm:col-span-2">Save product</button>
    </form>
  );
}