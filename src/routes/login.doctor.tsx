import { createFileRoute, redirect } from "@tanstack/react-router";

// Redirect old doctor login URL to unified auth page
export const Route = createFileRoute("/login/doctor")({
  beforeLoad: () => { throw redirect({ to: "/" }); },
  component: () => null,
});
