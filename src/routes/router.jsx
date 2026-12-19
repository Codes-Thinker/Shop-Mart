import { createBrowserRouter } from "react-router";
import MainLayout from "../components/layouts/mainlayout";
import AuthLayout from "../components/layouts/authlayout";
import UserDashboardLayout from "../components/layouts/userdashboardlayout";
import ProtectedRoute from "./protectedroute";
import Home from "../components/mainpages/home";
import Shop from "../components/mainpages/shop";
import ProductDetail from "../components/mainpages/productdetail";
import Cart from "../components/mainpages/cart";
import Wishlist from "../components/mainpages/wishlist";
import Checkout from "../components/mainpages/checkout";
import Auth from "../components/mainpages/auth";
import NotFound from "../components/mainpages/notfound";
import Overview from "../components/mainpages/user/overview";
import UserOrders from "../components/mainpages/user/orders";
import UserProfile from "../components/mainpages/user/profile";
import UserAddresses from "../components/mainpages/user/addresses";
import About from "../components/mainpages/about";

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/shop", element: <Shop /> },
      { path: "/about", element: <About /> },
      { path: "/product/:id", element: <ProductDetail /> },
      { path: "/cart", element: <Cart /> },
      { path: "/wishlist", element: <Wishlist /> },

      {
        element: <ProtectedRoute />,
        children: [
          { path: "/checkout", element: <Checkout /> },
          {
            path: "/dashboard",
            element: <UserDashboardLayout />,
            children: [
              { index: true, element: <Overview /> },
              { path: "orders", element: <UserOrders /> },
              { path: "addresses", element: <UserAddresses /> },
              { path: "wishlist", element: <Wishlist embedded /> },
              { path: "profile", element: <UserProfile /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Auth /> },
      { path: "/register", element: <Auth /> },
    ],
  },
]);

export default router;