import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import i18n from "../i18n";

const key = "sm_compare";

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export function useCompare() {
  const [ids, setIds] = useState(load);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(ids));
  }, [ids]);

  const toggle = (product) => {
    if (ids.includes(product.id)) {
      setIds(ids.filter((i) => i !== product.id));
      toast.success(
        i18n.t("product.compare.removed", {
          name: product.name,
          defaultValue: "{{name}} removed from compare",
        }),
        { id: "compare" }
      );
      return;
    }
    if (ids.length >= 3) {
      toast.error(
        i18n.t("product.compare.limit", {
          defaultValue: "You can compare up to 3 products",
        }),
        { id: "compare" }
      );
      return;
    }
    setIds([...ids, product.id]);
    toast.success(
      i18n.t("product.compare.added", {
        name: product.name,
        defaultValue: "{{name}} added to compare",
      }),
        { id: "compare" }
    );
  };

  const remove = (id) => setIds((prev) => prev.filter((i) => i !== id));
  const clear = () => setIds([]);

  return { ids, toggle, remove, clear };
}