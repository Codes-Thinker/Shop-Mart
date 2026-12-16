import { Outlet } from "react-router";
import CustomCursor from "../common/customcursor";
import ScrollToTop from "../common/scrolltotop";

export default function AuthLayout() {
  return (
    <>
      <CustomCursor />
      <ScrollToTop />
      <Outlet />
    </>
  );
}