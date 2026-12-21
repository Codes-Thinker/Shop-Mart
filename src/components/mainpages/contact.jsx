import { lazy } from "react";
import Hero from "../pages/contact/hero";
import Stats from "../pages/contact/stats";
import Form from "../pages/contact/form";
import Defer from "../common/defer";

const MapSection = lazy(() => import("../pages/contact/map"));
const Faq = lazy(() => import("../pages/contact/faq"));

export default function Contact() {
  return (
    <>
      <Hero />
      <Stats />
      <Form />
      <Defer minHeight={700}>
        <MapSection />
      </Defer>
      <Defer minHeight={600}>
        <Faq />
      </Defer>
    </>
  );
}
