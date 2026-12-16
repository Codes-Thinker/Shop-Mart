import Hero from "../pages/home/hero";
import MarqueeStrip from "../pages/home/marqueestrip";
import Categories from "../pages/home/categories";
import Featured from "../pages/home/featured";
import Deal from "../pages/home/deal";
import Brands from "../pages/home/brands";

export default function Home() {
  return (
    <>
      <Hero />
      <MarqueeStrip />
      <Categories />
      <Featured />
      <Deal />
      <Brands />
    </>
  );
}