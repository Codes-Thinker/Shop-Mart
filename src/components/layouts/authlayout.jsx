import { Suspense } from "react";
import { Outlet } from "react-router";
import CustomCursor from "../common/customcursor";
import PageLoader from "../common/pageloader";
import ScrollToTop from "../common/scrolltotop";

export default function AuthLayout() {
  return (
    <>
      <CustomCursor />
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </>
  );
}