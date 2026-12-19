import { MotionConfig } from "framer-motion";
import Hero from "../pages/about/hero";
import Stats from "../pages/about/stats";
import Story from "../pages/about/story";
import Values from "../pages/about/values";
import Team from "../pages/about/team";
import Faq from "../pages/about/faq";
import Cta from "../pages/about/cta";

export default function About() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="overflow-hidden">
        <Hero />
        <Stats />
        <Story />
        <Values />
        <Team />
        <Faq />
        <Cta />
      </main>
    </MotionConfig>
  );
}