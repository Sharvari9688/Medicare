import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import authBg from "@/assets/auth-bg.jpg";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { ArrowLeft, ShieldCheck, Sparkles, HeartPulse } from "lucide-react";

export function AuthLayout({
  title, subtitle, children, footer,
}: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      {/* Left form */}
      <div className="flex min-h-screen flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/" className="hidden items-center gap-1 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex">
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </Link>
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10 animate-fade-in">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>

        <p className="mt-auto text-center text-xs text-muted-foreground">© {new Date().getFullYear()} MediCare Health Cloud</p>
      </div>

      {/* Right showcase */}
      <div className="relative hidden overflow-hidden lg:block">
        <img src={authBg} alt="" aria-hidden="true" width={1200} height={1600} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 gradient-primary opacity-70" />
        <div className="relative flex h-full flex-col justify-between p-12 text-primary-foreground">
          <div />
          <div className="max-w-md space-y-6">
            <h2 className="text-4xl font-bold tracking-tight leading-tight">Care that follows you between every visit.</h2>
            <p className="text-primary-foreground/90">Appointments, prescriptions, AI summaries and follow-ups — all in one calm dashboard.</p>
            <div className="space-y-3">
              {[
                { icon: ShieldCheck, label: "End-to-end encrypted health records" },
                { icon: Sparkles, label: "AI-generated visit summaries" },
                { icon: HeartPulse, label: "Smart medication reminders" },
              ].map((f) => (
                <div key={f.label} className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 backdrop-blur"><f.icon className="h-4 w-4" /></div>
                  <span className="text-sm">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
          <blockquote className="max-w-md text-sm text-primary-foreground/90">
            "MediCare turned my chronic care into something manageable. The AI summary alone is worth it."
            <footer className="mt-2 text-xs text-primary-foreground/70">— Priya D., patient</footer>
          </blockquote>
        </div>
      </div>
    </div>
  );
}
