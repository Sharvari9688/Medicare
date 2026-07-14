import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CalendarClock, CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/doctor/notifications")({
  head: () => ({ meta: [{ title: "Notifications — MediCare" }] }),
  component: DN,
});

const items = [
  { type: "confirmed", title: "New appointment", desc: "Sneha Rao booked for 10:15 today", time: "10m ago", unread: true },
  { type: "ai", title: "AI summary ready", desc: "Rahul Kapoor · pre-visit summary", time: "22m ago", unread: true },
  { type: "reminder", title: "Follow-up due", desc: "Vikram Bose · overdue by 2 days", time: "1h ago", unread: true },
  { type: "cancelled", title: "Appointment cancelled", desc: "Manav Shah cancelled 12:30 slot", time: "2h ago", unread: false },
];

const map = {
  confirmed: { i: CheckCircle2, c: "bg-success/15 text-success" },
  ai: { i: Sparkles, c: "bg-ai/10 text-ai" },
  reminder: { i: CalendarClock, c: "bg-primary/10 text-primary" },
  cancelled: { i: AlertTriangle, c: "bg-urgent/10 text-urgent" },
};

function DN() {
  return (
    <AppShell role="doctor">
      <PageHeader title="Notifications" subtitle="Clinical alerts and appointment updates." />
      <Card className="border-border p-2">
        <ol className="relative space-y-1 border-l-2 border-border pl-6 py-3">
          {items.map((n, i) => {
            const M = map[n.type as keyof typeof map];
            return (
              <li key={i} className="relative rounded-xl p-3 hover:bg-muted/50">
                <span className={cn("absolute -left-[26px] grid h-4 w-4 place-items-center rounded-full ring-4 ring-background", M.c)}><M.i className="h-2.5 w-2.5" /></span>
                <div className="flex items-start gap-3">
                  <div className={cn("hidden h-10 w-10 shrink-0 place-items-center rounded-xl sm:grid", M.c)}><M.i className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="truncate text-sm font-semibold">{n.title}</p>{n.unread && <Badge className="bg-primary/10 text-primary">New</Badge>}</div>
                    <p className="text-sm text-muted-foreground">{n.desc}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{n.time}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>
    </AppShell>
  );
}
