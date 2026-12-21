import { lazy } from "react";
import Hero from "../pages/home/hero";
import Defer from "../common/defer";

const MarqueeStrip = lazy(() => import("../pages/home/marqueestrip"));
const Categories = lazy(() => import("../pages/home/categories"));
const Featured = lazy(() => import("../pages/home/featured"));
const Deal = lazy(() => import("../pages/home/deal"));
const Brands = lazy(() => import("../pages/home/brands"));
const Reviews = lazy(() => import("../pages/home/reviews"));
const Why = lazy(() => import("../pages/home/why"));

export default function Home() {
  return (
    <>
      <Hero />
      <Defer minHeight={120}>
        <MarqueeStrip />
      </Defer>
      <Defer minHeight={640}>
        <Categories />
      </Defer>
      <Defer minHeight={900}>
        <Featured />
      </Defer>
      <Defer minHeight={720}>
        <Deal />
      </Defer>
      <Defer minHeight={420}>
        <Brands />
      </Defer>
      <Defer minHeight={760}>
        <Reviews />
      </Defer>
      <Defer minHeight={640}>
        <Why />
      </Defer>
    </>
  );
}
