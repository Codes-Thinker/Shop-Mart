import { lazy } from "react";
import { MotionConfig } from "framer-motion";
import Hero from "../pages/about/hero";
import Defer from "../common/defer";

const Stats = lazy(() => import("../pages/about/stats"));
const Story = lazy(() => import("../pages/about/story"));
const Values = lazy(() => import("../pages/about/values"));
const Team = lazy(() => import("../pages/about/team"));
const Faq = lazy(() => import("../pages/about/faq"));
const Cta = lazy(() => import("../pages/about/cta"));

export default function About() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="overflow-hidden">
        <Hero />
        <Defer minHeight={300}>
          <Stats />
        </Defer>
        <Defer minHeight={900}>
          <Story />
        </Defer>
        <Defer minHeight={700}>
          <Values />
        </Defer>
        <Defer minHeight={800}>
          <Team />
        </Defer>
        <Defer minHeight={600}>
          <Faq />
        </Defer>
        <Defer minHeight={700}>
          <Cta />
        </Defer>
      </main>
    </MotionConfig>
  );
}
