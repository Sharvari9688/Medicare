import { createFileRoute, redirect } from "@tanstack/react-router";

// Redirect old patient login URL to unified auth page
export const Route = createFileRoute("/login/patient")({
  beforeLoad: () => { throw redirect({ to: "/" }); },
  component: () => null,
});
