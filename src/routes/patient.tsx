import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/auth";

export const Route = createFileRoute("/patient")({
  beforeLoad: () => {
    if (auth.getRole() !== "patient") {
      throw redirect({ to: "/", search: { next: "/patient" } });
    }
  },
  component: () => <Outlet />,
});
