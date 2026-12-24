import { Suspense } from "react";
import { Outlet } from "react-router";
import { Toaster } from "react-hot-toast";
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
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#20243a",
            color: "#eceef8",
            border: "1px solid #363c5c",
          },
          iconTheme: { primary: "#c8f542", secondary: "#171a26" },
        }}
      />
    </>
  );
}