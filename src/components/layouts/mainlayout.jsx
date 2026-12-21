import { Suspense } from "react";
import { Outlet } from "react-router";
import { Toaster } from "react-hot-toast";
import Preloader from "../common/preloader";
import CustomCursor from "../common/customcursor";
import ScrollToTop from "../common/scrolltotop";
import Navbar from "../common/navbar";
import Footer from "../common/footer";
import PageLoader from "../common/pageloader";
import CartDrawer from "../common/cartdrawer";

export default function MainLayout() {
  return (
    <>
      <Preloader />
      <CustomCursor />
      <ScrollToTop />
      <Navbar />
      <main className="min-h-screen">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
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