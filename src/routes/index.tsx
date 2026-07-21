import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  HeartPulse, Stethoscope, User, Mail, Phone, Lock, Eye, EyeOff,
  Loader2, Sparkles, ShieldCheck, CalendarClock, ArrowRight, CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediCare — Sign In or Register" },
      { name: "description", content: "Patient registration & login, and doctor login for MediCare Health Cloud." },
    ],
  }),
  component: AuthPage,
});

/* ─── tiny helpers ─────────────────────────────────────────────────── */

function PasswordField({ id, label, placeholder = "••••••••", required = true }: {
  id: string; label: string; placeholder?: string; required?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative mt-1">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          required={required}
          className="pl-9 pr-10"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

/* ─── tabs ─────────────────────────────────────────────────────────── */

type Tab = "register" | "patient-login" | "doctor-login";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "register", label: "Patient Register", icon: User },
  { id: "patient-login", label: "Patient Login", icon: HeartPulse },
  { id: "doctor-login", label: "Doctor Login", icon: Stethoscope },
];

/* ─── main page ────────────────────────────────────────────────────── */

function AuthPage() {
  const [tab, setTab] = useState<Tab>("register");

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* ── Left panel – brand / features ── */}
      <div className="hidden md:flex md:w-[45%] lg:w-[42%] flex-col justify-between relative overflow-hidden gradient-primary text-primary-foreground p-10 lg:p-14">
        {/* decorative blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/20 backdrop-blur">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">MediCare</span>
          </div>
          <p className="mt-3 text-sm text-primary-foreground/70">Healthcare Cloud Platform</p>
        </div>

        <div className="relative space-y-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
              Your health,<br />managed smarter.
            </h1>
            <p className="mt-4 text-primary-foreground/80 text-sm leading-relaxed max-w-xs">
              Book appointments, get AI-powered visit summaries, and never miss a follow-up — all in one secure platform.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: CalendarClock, text: "Instant appointment booking" },
              { icon: Sparkles, text: "AI-generated visit summaries" },
              { icon: ShieldCheck, text: "HIPAA & DPDP compliant security" },
              { icon: CheckCircle2, text: "Doctor-registered by our admins" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm text-primary-foreground/90">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-primary-foreground/50">
          © {new Date().getFullYear()} MediCare Health Cloud
        </p>
      </div>

      {/* ── Right panel – forms ── */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8 bg-background">
        {/* mobile logo */}
        <div className="mb-8 flex items-center gap-2 md:hidden">
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary text-primary-foreground">
            <HeartPulse className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">MediCare</span>
        </div>

        <div className="w-full max-w-md">
          {/* Tab switcher */}
          <div className="mb-8 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`tab-${id}`}
                onClick={() => setTab(id)}
                className={cn(
                  "flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs sm:text-sm font-medium transition-all",
                  tab === id
                    ? "gradient-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/60",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="leading-tight text-center">{label}</span>
              </button>
            ))}
          </div>

          {/* Form panels */}
          {tab === "register" && <PatientRegisterForm onSwitch={() => setTab("patient-login")} />}
          {tab === "patient-login" && <PatientLoginForm onSwitch={() => setTab("register")} />}
          {tab === "doctor-login" && <DoctorLoginForm />}
        </div>
      </div>
    </div>
  );
}

/* ─── Patient Register ─────────────────────────────────────────────── */

function PatientRegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("pw") as string;
    const first_name = formData.get("first_name") as string;
    const last_name = formData.get("last_name") as string;
    const phone = formData.get("phone") as string;

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, role: "patient", first_name, last_name, phone }),
        requiresAuth: false
      });

      toast.success("Account created successfully! Please sign in.");
      onSwitch(); // Switch to login tab
    } catch (error: any) {
      toast.error(error.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold tracking-tight">Create patient account</h2>
      <p className="mt-1 text-sm text-muted-foreground">Free forever. Set up in under a minute.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="first_name">First name</Label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="first_name" name="first_name" required className="pl-9" placeholder="Aarav" />
            </div>
          </div>
          <div>
            <Label htmlFor="last_name">Last name</Label>
            <Input id="last_name" name="last_name" required className="mt-1" placeholder="Sharma" />
          </div>
        </div>

        <div>
          <Label htmlFor="reg_email">Email</Label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="reg_email" name="email" type="email" required className="pl-9" placeholder="you@example.com" />
          </div>
        </div>

        <div>
          <Label htmlFor="phone">Phone</Label>
          <div className="relative mt-1">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="phone" name="phone" required className="pl-9" placeholder="+91 98765 43210" />
          </div>
        </div>

        <PasswordField id="pw" label="Password" placeholder="At least 8 characters" />

        <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
          <input type="checkbox" required className="mt-0.5 accent-primary" />
          I agree to the{" "}
          <a href="#" className="text-primary hover:underline font-medium">Terms</a> and{" "}
          <a href="#" className="text-primary hover:underline font-medium">Privacy Policy</a>.
        </label>

        <Button type="submit" disabled={loading} id="btn-patient-register" className="w-full gradient-primary shadow-soft">
          {loading
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating account…</>
            : <>Create account <ArrowRight className="ml-1.5 h-4 w-4" /></>
          }
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <button onClick={onSwitch} className="font-semibold text-primary hover:underline">
          Sign in
        </button>
      </p>
    </div>
  );
}

/* ─── Patient Login ────────────────────────────────────────────────── */

function PatientLoginForm({ onSwitch }: { onSwitch: () => void }) {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("pw") as string;

    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        requiresAuth: false
      });
      
      if (res.user?.role !== "patient") {
        throw new Error("Invalid credentials for patient portal.");
      }

      auth.setAuth("patient", res.token);
      toast.success("Welcome back!");
      nav({ to: "/patient" });
    } catch (error: any) {
      toast.error(error.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold tracking-tight">Patient sign in</h2>
      <p className="mt-1 text-sm text-muted-foreground">Manage appointments, prescriptions and follow-ups.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="p_email">Email</Label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="p_email" name="email" type="email" required className="pl-9" placeholder="you@example.com" />
          </div>
        </div>

        <PasswordField id="pw" label="Password" />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-primary" /> Remember me
          </label>
          <a href="/forgot-password" className="font-medium text-primary hover:underline">
            Forgot password?
          </a>
        </div>

        <Button type="submit" disabled={loading} id="btn-patient-login" className="w-full gradient-primary shadow-soft">
          {loading
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</>
            : <>Sign in <ArrowRight className="ml-1.5 h-4 w-4" /></>
          }
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <button onClick={onSwitch} className="font-semibold text-primary hover:underline">
          Create one
        </button>
      </p>
    </div>
  );
}

/* ─── Doctor Login ─────────────────────────────────────────────────── */

function DoctorLoginForm() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("pw") as string;

    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        requiresAuth: false
      });

      if (res.user?.role !== "doctor") {
        throw new Error("Invalid credentials for doctor portal.");
      }

      auth.setAuth("doctor", res.token);
      toast.success("Welcome back, Doctor.");
      nav({ to: "/doctor" });
    } catch (error: any) {
      toast.error(error.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
        <Stethoscope className="h-3.5 w-3.5" /> Clinician portal
      </div>
      <h2 className="text-2xl font-bold tracking-tight">Doctor sign in</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Access today's schedule, AI summaries and consultation notes.
      </p>
      <p className="mt-1 text-xs text-muted-foreground bg-muted/60 rounded-lg px-3 py-2">
        <ShieldCheck className="inline h-3.5 w-3.5 mr-1 text-primary" />
        Doctor accounts are created by the clinic administrator.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="d_email">Medical council email</Label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="d_email" name="email" type="email" required className="pl-9" placeholder="doctor@clinic.com" />
          </div>
        </div>

        <PasswordField id="pw" label="Password" />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-primary" /> Keep me signed in
          </label>
          <a href="/forgot-password" className="font-medium text-primary hover:underline">
            Forgot?
          </a>
        </div>

        <Button type="submit" disabled={loading} id="btn-doctor-login" className="w-full gradient-primary shadow-soft">
          {loading
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</>
            : <>Sign in <ArrowRight className="ml-1.5 h-4 w-4" /></>
          }
        </Button>
      </form>
    </div>
  );
}
