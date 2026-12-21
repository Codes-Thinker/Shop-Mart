import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/authcontext";

export default function AdminRoute() {
  const { user } = useAuth();

  // Anyone who isn't an admin gets the normal "page not found" page.
  if (user?.role !== "admin") return <Navigate to="/404" replace />;

  return <Outlet />;
}