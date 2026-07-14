import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { PasswordInput } from "@/components/auth-parts";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password — MediCare" }] }),
  component: Reset,
});

function Reset() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get("pw") as string;
    const confirmPassword = formData.get("pw2") as string;

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    const resetToken = sessionStorage.getItem("reset_token") || "";
    if (!resetToken) {
      toast.error("Reset session expired. Please start again.");
      nav({ to: "/forgot-password" });
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ resetToken, newPassword }),
        requiresAuth: false,
      });
      sessionStorage.removeItem("reset_token");
      sessionStorage.removeItem("reset_email");
      toast.success("Password updated successfully! Please sign in.");
      nav({ to: "/" });
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Use at least 6 characters with a mix of letters and numbers.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput id="pw" label="New password" required />
        <PasswordInput id="pw2" label="Confirm password" required />
        <Button type="submit" disabled={loading} className="w-full gradient-primary">
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating…</> : "Update password"}
        </Button>
      </form>
    </AuthLayout>
  );
}
