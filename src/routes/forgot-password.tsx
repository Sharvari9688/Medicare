import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot Password — MediCare" }] }),
  component: Forgot,
});

function Forgot() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        requiresAuth: false,
      });
      toast.success("Reset code sent! Check your email.");
      // Pass email via sessionStorage so verify-otp can use it
      sessionStorage.setItem("reset_email", email);
      nav({ to: "/verify-otp" });
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll send you a one-time verification code to your email."
      footer={<>Remembered it? <Link to="/" className="font-semibold text-primary hover:underline">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="em">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="em" type="email" required className="pl-9" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
        </div>
        <Button type="submit" disabled={loading} className="w-full gradient-primary">
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : "Send code"}
        </Button>
      </form>
    </AuthLayout>
  );
}
