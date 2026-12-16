import { createBrowserRouter } from "react-router";
import MainLayout from "../components/layouts/mainlayout";
import AuthLayout from "../components/layouts/authlayout";
import ProtectedRoute from "./protectedroute";
import Home from "../components/mainpages/home";
import NotFound from "../components/mainpages/notfound";

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <Home /> },

      {
        element: <ProtectedRoute />,
        children: [],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [],
  },
  {
    element: <ProtectedRoute />,
    children: [],
  },
]);

export default router;