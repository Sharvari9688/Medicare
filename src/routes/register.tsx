import { createFileRoute, redirect } from "@tanstack/react-router";

// Redirect old /register to unified auth page (register tab is the default)
export const Route = createFileRoute("/register")({
  beforeLoad: () => { throw redirect({ to: "/" }); },
  component: () => null,
});
