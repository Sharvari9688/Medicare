import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/verify-otp")({
  head: () => ({ meta: [{ title: "Verify OTP — MediCare" }] }),
  component: Verify,
});

function Verify() {
  const nav = useNavigate();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const email = sessionStorage.getItem("reset_email") || "";
    try {
      const res = await apiFetch("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp: code }),
        requiresAuth: false,
      });
      // Store reset token for the next step
      sessionStorage.setItem("reset_token", res.resetToken);
      toast.success("Verified! Set your new password.");
      nav({ to: "/reset-password" });
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Enter verification code" subtitle="We sent a 6-digit code to your email. It's valid for 10 minutes.">
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={code} onChange={setCode}>
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} className="h-14 w-12 text-lg" />)}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" className="w-full gradient-primary" disabled={code.length < 6 || loading}>
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying…</> : "Verify"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Didn't get it? <button type="button" className="font-medium text-primary hover:underline">Resend code</button>
        </p>
      </form>
    </AuthLayout>
  );
}
