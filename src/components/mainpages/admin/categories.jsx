import { motion } from "framer-motion";
import { FiTag } from "react-icons/fi";
import { Hero, box, reveal } from "../../pages/admin/kit";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import { categories } from "../../../data/categories";
import { products, syncCatalog } from "../../../data/products";
import { ADMIN_PATH } from "../../../routes/adminpath";

const field = "w-full rounded-2xl border border-border bg-surface px-4 py-3 outline-none focus:border-accent";

const read = (key, empty) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || empty;
  } catch {
    return empty;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export default function AdminCategories() {
  const [, setVersion] = useState(0);
  const [open, setOpen] = useState("");
  const [editing, setEditing] = useState(null);
  const [moveTo, setMoveTo] = useState("");
  const custom = read("sm_admin_categories", []);
  const info = read("sm_admin_category_info", {});

  const refresh = () => {
    syncCatalog();
    setVersion((v) => v + 1);
  };

  const save = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = Object.fromEntries(new FormData(form));
    const name = v.name.trim();
    const id = editing?.id || name.toLowerCase().replace(/\s+/g, "-");
    if (!id || (!editing && categories.some((c) => c.id === id))) return toast.error("Enter a new category name");
    write("sm_admin_category_info", { ...info, [id]: { name, image: v.image.trim(), description: v.description.trim() } });
    if (!editing) {
      write("sm_admin_categories", [...custom.filter((c) => c !== id), id]);
      write("sm_admin_removed_categories", read("sm_admin_removed_categories", []).filter((c) => c !== id));
    }
    form.reset();
    setEditing(null);
    refresh();
    toast.success("Category saved");
  };

  const remove = (id) => {
    const items = products.filter((p) => p.category === id);
    let target = "";
    if (items.length) {
      const others = categories.filter((c) => c.id !== id).map((c) => c.id);
      target = others.includes(moveTo) ? moveTo : "";
      if (!target) return toast.error("Choose where to move its products first");
      const moves = read("sm_admin_moves", {});
      items.forEach((p) => (moves[p.id] = target));
      write("sm_admin_moves", moves);
    }
    write("sm_admin_categories", custom.filter((c) => c !== id));
    write("sm_admin_removed_categories", [...read("sm_admin_removed_categories", []), id]);
    setEditing(null);
    refresh();
    toast.success("Category removed");
  };

  return (
    <div className="space-y-6">
      <Hero icon={FiTag} title="Categories" text={`${categories.length} categories, ${products.length} products`} />

      <form key={editing?.id || "new"} onSubmit={save} className={`${box} grid gap-3 sm:grid-cols-2`}>
        <h2 className="text-xl font-extrabold sm:col-span-2">{editing ? `Edit ${editing.name}` : "Add category"}</h2>
        <input name="name" defaultValue={editing?.name} required placeholder="Category name" className={field} />
        <input name="image" defaultValue={info[editing?.id]?.image} type="text" placeholder="Image URL" className={field} />
        <textarea name="description" defaultValue={info[editing?.id]?.description} rows="2" placeholder="Description" className={`${field} sm:col-span-2`} />
        {editing && (
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
            <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className={field}>
              <option value="">Move its products to...</option>
              {categories.filter((c) => c.id !== editing.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="button" onClick={() => remove(editing.id)} className="rounded-full border border-red-400 px-6 py-3 font-semibold text-red-300 hover:bg-red-400/10">Delete</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-border px-6 py-3 font-semibold hover:border-accent">Cancel</button>
          </div>
        )}
        <button type="submit" className="rounded-full bg-accent px-6 py-3 font-semibold text-bg transition hover:brightness-110 sm:col-span-2">Save category</button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => {
          const items = products.filter((p) => p.category === c.id);
          return (
            <motion.div key={c.id} {...reveal(i % 3)} whileHover={{ y: -8 }} className="group rounded-3xl border border-border bg-surface/60 p-4 transition-shadow hover:border-accent/60 hover:shadow-xl hover:shadow-primary/20">
              <div className="relative overflow-hidden rounded-2xl bg-surface-2">
                <img src={c.image} alt="" className="h-44 w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-linear-to-t from-bg/90 to-transparent" />
                <h2 className="absolute bottom-3 left-4 text-xl font-extrabold">{c.name}</h2>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(items.length * 100) / (products.length || 1)}%` }} viewport={{ once: true }} transition={{ duration: 1 }} className="h-full rounded-full bg-accent" />
              </div>
              <p className="text-sm text-muted">{info[c.id]?.description}</p>
              <div className="mt-2 flex items-center justify-between text-sm font-semibold">
                <button type="button" onClick={() => setOpen(open === c.id ? "" : c.id)} className="hover:text-accent">
                  {items.length} products
                </button>
                <button type="button" onClick={() => { setEditing(c); setMoveTo(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-accent">Edit</button>
              </div>
              {open === c.id && items.map((p) => (
                <Link key={p.id} to={`${ADMIN_PATH}/products/${p.id}`} className="mt-2 block border-t border-border pt-2 text-sm hover:text-accent">
                  {p.name}
                </Link>
              ))}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}