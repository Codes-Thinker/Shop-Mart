import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import MainLayout from "../components/layouts/mainlayout";
import AuthLayout from "../components/layouts/authlayout";
import ProtectedRoute from "./protectedroute";
import AdminRoute from "./adminroute";
import { ADMIN_PATH } from "./adminpath";
import Home from "../components/mainpages/home";

const UserDashboardLayout = lazy(() => import("../components/layouts/userdashboardlayout"));
const Shop = lazy(() => import("../components/mainpages/shop"));
const ProductDetail = lazy(() => import("../components/mainpages/productdetail"));
const Compare = lazy(() => import("../components/mainpages/compare"));
const Cart = lazy(() => import("../components/mainpages/cart"));
const Wishlist = lazy(() => import("../components/mainpages/wishlist"));
const Checkout = lazy(() => import("../components/mainpages/checkout"));
const Auth = lazy(() => import("../components/mainpages/auth"));
const NotFound = lazy(() => import("../components/mainpages/notfound"));
const Overview = lazy(() => import("../components/mainpages/user/overview"));
const UserOrders = lazy(() => import("../components/mainpages/user/orders"));
const UserProfile = lazy(() => import("../components/mainpages/user/profile"));
const UserAddresses = lazy(() => import("../components/mainpages/user/addresses"));
const About = lazy(() => import("../components/mainpages/about"));
const Contact = lazy(() => import("../components/mainpages/contact"));

// Admin pages use the router's own lazy loading, so they need no <Suspense>.
const load = (importer) => async () => ({
  Component: (await importer()).default,
});

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/shop", element: <Shop /> },
      { path: "/about", element: <About /> },
      { path: "/contact", element: <Contact /> },
      { path: "/product/:id", element: <ProductDetail /> },
      { path: "/compare", element: <Compare /> },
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
  {
    path: ADMIN_PATH,
    Component: AdminRoute,
    children: [
      {
        lazy: load(() => import("../components/layouts/adminlayout")),
        children: [
          {
            index: true,
            lazy: load(() => import("../components/mainpages/admin/overview")),
          },
          {
            path: "orders",
            lazy: load(() => import("../components/mainpages/admin/orders")),
          },
          {
            path: "products",
            lazy: load(() => import("../components/mainpages/admin/products")),
          },
          {
            path: "orders/:id",
            lazy: async () => ({ Component: (await import("../components/mainpages/admin/detail")).OrderDetail }),
          },
          {
            path: "products/:id",
            lazy: async () => ({ Component: (await import("../components/mainpages/admin/detail")).ProductDetail }),
          },
          {
            path: "customers/:id",
            lazy: async () => ({ Component: (await import("../components/mainpages/admin/detail")).CustomerDetail }),
          },
          {
            path: "products/new",
            lazy: load(() => import("../components/mainpages/admin/productform")),
          },
          {
            path: "categories",
            lazy: load(() => import("../components/mainpages/admin/categories")),
          },
          {
            path: "customers",
            lazy: load(() => import("../components/mainpages/admin/customers")),
          },
        ],
      },
    ],
  },
]);

export default router;