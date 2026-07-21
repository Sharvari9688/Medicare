import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { PasswordInput } from "@/components/auth-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, Loader2, Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Admin Login — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted/30 p-4">
      <div className="pointer-events-none absolute inset-0 gradient-hero" />
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-ai/15 blur-3xl" />

      <div className="absolute left-4 top-4 flex items-center gap-2 sm:left-6 sm:top-6">
        <Link to="/" className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
      </div>
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6"><ThemeToggle /></div>

      <Card className="relative w-full max-w-md overflow-hidden border-border p-8 shadow-lift animate-fade-in">
        <div className="absolute inset-x-0 top-0 h-1 gradient-ai" />
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 grid h-14 w-14 place-items-center rounded-2xl gradient-ai text-ai-foreground shadow-soft">
            <Shield className="h-7 w-7" />
          </div>
          <Logo showText={false} className="hidden" />
          <h1 className="text-2xl font-bold tracking-tight">Administrator sign-in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Restricted access. All sessions are audited.</p>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            
            const formData = new FormData(e.currentTarget);
            const email = formData.get("em") as string;
            const password = formData.get("pw") as string;
            const otp = formData.get("otp") as string;

            try {
              const res = await apiFetch("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({ email, password, otp }),
                requiresAuth: false
              });
              
              if (res.user?.role !== "admin") {
                throw new Error("Invalid credentials for admin portal.");
              }
              
              auth.setAuth("admin", res.token);
              toast.success("Signed in as admin");
              nav({ to: "/admin" });
            } catch (error: any) {
              toast.error(error.toString());
            } finally {
              setLoading(false);
            }
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <Label htmlFor="em">Admin email</Label>
            <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="em" name="em" type="email" required className="pl-9" placeholder="admin@medicare.health" /></div>
          </div>
          <PasswordInput id="pw" label="Password" required />
          <div>
            <Label htmlFor="otp">2FA code</Label>
            <Input id="otp" name="otp" required placeholder="6-digit code" inputMode="numeric" maxLength={6} />
          </div>
          <Button type="submit" disabled={loading} className="w-full gradient-ai text-ai-foreground">
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying…</> : "Sign in securely"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground">This login is monitored. Unauthorized access is prohibited.</p>
      </Card>
    </div>
  );
}
