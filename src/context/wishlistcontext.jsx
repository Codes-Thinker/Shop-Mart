import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import i18n from "../i18n";

const WishlistContext = createContext(null);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem("sm_wishlist")) || [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load);

  useEffect(() => {
    localStorage.setItem("sm_wishlist", JSON.stringify(ids));
  }, [ids]);

  const isWished = (id) => ids.includes(id);

  const toggleWishlist = (product) => {
    const exists = ids.includes(product.id);
    setIds((prev) =>
      exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );
    toast.success(
      i18n.t(exists ? "wishlist.removed" : "wishlist.added", {
        name: product.name,
      }),
      { id: "wishlist" }
    );
  };

  return (
    <WishlistContext.Provider
      value={{ ids, count: ids.length, isWished, toggleWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);