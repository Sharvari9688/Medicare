import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/admin/login") return;
    if (auth.getRole() !== "admin") {
      throw redirect({ to: "/admin/login" });
    }
  },
  component: () => <Outlet />,
});
