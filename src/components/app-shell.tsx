import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, CalendarPlus, CalendarClock, Stethoscope, FileText, Pill, BellRing,
  Sparkles, UserRound, Settings, LogOut, Menu, X, Users, ClipboardList, PieChart,
  Clock, CalendarX, Layers, LineChart, ShieldCheck, Search, Bell,
} from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { auth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

type Role = "patient" | "doctor" | "admin";

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string };

const menus: Record<Role, NavItem[]> = {
  patient: [
    { to: "/patient", label: "Dashboard", icon: LayoutDashboard },
    { to: "/patient/book", label: "Book & Find Doctors", icon: CalendarPlus },
    { to: "/patient/appointments", label: "Appointments", icon: CalendarClock },
    { to: "/patient/prescription", label: "Prescription", icon: Pill },
    { to: "/patient/summary", label: "AI Visit Summary", icon: Sparkles, badge: "AI" },
    { to: "/patient/profile", label: "Profile", icon: UserRound },
  ],
  doctor: [
    { to: "/doctor", label: "Dashboard", icon: LayoutDashboard },
    { to: "/doctor/appointments", label: "Today's Appointments", icon: CalendarClock },
    { to: "/doctor/patients", label: "Patient History", icon: Users },
    { to: "/doctor/ai-summary", label: "AI Symptom Summary", icon: Sparkles, badge: "AI" },
    { to: "/doctor/prescription", label: "Prescription", icon: Pill },
    { to: "/doctor/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/doctors", label: "Doctor Management", icon: Stethoscope },
    { to: "/admin/patients", label: "Patients", icon: Users },
    { to: "/admin/appointments", label: "Appointments", icon: CalendarClock },
    { to: "/admin/leave", label: "Leave Management", icon: CalendarX },
    { to: "/admin/specializations", label: "Specializations", icon: Layers },
    { to: "/admin/profile", label: "Profile", icon: UserRound },
  ],
};

const roleBadges: Record<Role, { badge: string; badgeColor: string }> = {
  patient: { badge: "Verified", badgeColor: "bg-success/15 text-success" },
  doctor: { badge: "On Duty", badgeColor: "bg-primary/15 text-primary" },
  admin: { badge: "Admin", badgeColor: "bg-ai/15 text-ai" },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const items = menus[role];
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Dynamic profile state
  const [profileName, setProfileName] = useState<string>(role === "admin" ? "Admin" : "...");
  const [profileSub, setProfileSub] = useState<string>(
    role === "patient" ? "Patient" : role === "doctor" ? "Doctor" : "Administrator"
  );

  useEffect(() => {
    if (role === "admin") {
      setProfileName("Admin");
      setProfileSub("Administrator");
      return;
    }
    const endpoint = role === "patient" ? "/patient/profile" : "/doctor/profile";
    apiFetch(endpoint)
      .then((data: any) => {
        if (role === "patient") {
          const first = data.first_name || "";
          const last = data.last_name || "";
          const fullName = `${first} ${last}`.trim() || "Patient";
          setProfileName(fullName);
          setProfileSub("Patient");
        } else {
          const name = data.name || "Doctor";
          setProfileName(name.startsWith("Dr.") ? name : `Dr. ${name}`);
          setProfileSub(data.specialty || "Doctor");
        }
      })
      .catch(() => {
        // Fallback on error
        setProfileName(role === "patient" ? "Patient" : "Doctor");
      });
  }, [role]);

  const meta = {
    name: profileName,
    sub: profileSub,
    initials: getInitials(profileName),
    ...roleBadges[role],
  };

  const isActive = (to: string) =>
    to === `/${role}` ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const logout = () => { auth.clear(); nav({ to: role === "admin" ? "/admin/login" : "/" }); };

  return (
    <div className="flex min-h-screen w-full bg-muted/30">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
          <Link to="/"><Logo /></Link>
          <button onClick={() => setOpen(false)} className="rounded-md p-1.5 hover:bg-sidebar-accent lg:hidden" aria-label="Close menu">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary/15 text-primary font-semibold">{meta.initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{meta.name}</p>
            <p className="truncate text-xs text-muted-foreground">{meta.sub}</p>
          </div>
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", meta.badgeColor)}>{meta.badge}</span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((it) => {
            const Icon = it.icon;
            const active = isActive(it.to);
            return (
              <Link
                key={it.to}
                to={it.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "gradient-primary text-primary-foreground shadow-soft"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                <Icon className={cn("h-4.5 w-4.5 shrink-0", active ? "" : "opacity-80")} />
                <span className="flex-1 truncate">{it.label}</span>
                {it.badge && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      it.badge === "AI"
                        ? "gradient-ai text-ai-foreground"
                        : active
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-urgent/15 text-urgent",
                    )}
                  >
                    {it.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 glass px-4 sm:px-6">
          <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-accent lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search patients, doctors, records…" className="pl-9" />
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-urgent animate-pulse-ring" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full pl-1 pr-2 hover:bg-accent">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">{meta.initials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:inline">{meta.name.split(" ")[0]}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold">{meta.name}</div>
                  <div className="text-xs font-normal text-muted-foreground">{meta.sub}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to={`/${role}/profile`}>Profile</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to={`/${role}/settings`}>Settings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive"><LogOut className="mr-2 h-4 w-4" /> Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title, subtitle, actions, badge,
}: { title: string; subtitle?: string; actions?: ReactNode; badge?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  icon: Icon, label, value, hint, tone = "primary",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string; value: string | number; hint?: string;
  tone?: "primary" | "teal" | "success" | "warning" | "ai" | "urgent";
}) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    teal: "bg-teal/10 text-teal",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning-foreground",
    ai: "bg-ai/10 text-ai",
    urgent: "bg-urgent/10 text-urgent",
  } as const;
  return (
    <div className="group rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between">
        <div className={cn("grid h-11 w-11 place-items-center rounded-xl", toneMap[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export { Badge, ShieldCheck, PieChart };
