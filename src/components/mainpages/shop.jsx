import { useState } from "react";
import useShopFilters from "../../hooks/useshopfilters";
import ShopHeader from "../pages/shop/shopheader";
import Toolbar from "../pages/shop/toolbar";
import Filters from "../pages/shop/filters";
import ProductGrid from "../pages/shop/productgrid";

export default function Shop() {
  const shop = useShopFilters();
  const [sheet, setSheet] = useState(false);

  return (
    <>
      <ShopHeader shop={shop} />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <Filters shop={shop} open={sheet} onClose={() => setSheet(false)} />
        <div className="min-w-0">
          <Toolbar shop={shop} onOpenFilters={() => setSheet(true)} />
          <ProductGrid shop={shop} />
        </div>
      </div>
    </>
  );
}