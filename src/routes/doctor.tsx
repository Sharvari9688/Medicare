import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/auth";

export const Route = createFileRoute("/doctor")({
  beforeLoad: () => {
    if (auth.getRole() !== "doctor") {
      throw redirect({ to: "/", search: { next: "/doctor" } });
    }
  },
  component: () => <Outlet />,
});
