import Hero from "../pages/home/hero";
import MarqueeStrip from "../pages/home/marqueestrip";
import Categories from "../pages/home/categories";
import Featured from "../pages/home/featured";
import Deal from "../pages/home/deal";
import Brands from "../pages/home/brands";
import Reviews from "../pages/home/reviews";
import Why from "../pages/home/why";

export default function Home() {
  return (
    <>
      <Hero />
      <MarqueeStrip />
      <Categories />
      <Featured />
      <Deal />
      <Brands />
      <Reviews />
      <Why />
    </>
  );
}