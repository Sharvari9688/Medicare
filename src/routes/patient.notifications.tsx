import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Bell, AlertTriangle, Sparkles, Pill } from "lucide-react";
import { notifications } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/patient/notifications")({
  head: () => ({ meta: [{ title: "Notifications — MediCare" }] }),
  component: N,
});

const iconOf = (t: string) =>
  t === "confirmed" ? { i: CheckCircle2, c: "bg-success/15 text-success" } :
  t === "cancelled" ? { i: AlertTriangle, c: "bg-urgent/10 text-urgent" } :
  t === "ai" ? { i: Sparkles, c: "bg-ai/10 text-ai" } :
  t === "reminder" ? { i: Pill, c: "bg-primary/10 text-primary" } :
  { i: Bell, c: "bg-muted text-muted-foreground" };

function N() {
  return (
    <AppShell role="patient">
      <PageHeader title="Notifications" subtitle={`${notifications.filter(n => n.unread).length} unread messages`}
        actions={<Button variant="outline">Mark all read</Button>}
      />

      <Card className="border-border p-2">
        <ol className="relative space-y-1 border-l-2 border-border pl-6 py-3">
          {notifications.map((n) => {
            const { i: Icon, c } = iconOf(n.type);
            return (
              <li key={n.id} className="relative rounded-xl p-3 transition-colors hover:bg-muted/50">
                <span className={cn("absolute -left-[26px] grid h-4 w-4 place-items-center rounded-full ring-4 ring-background", c)}><Icon className="h-2.5 w-2.5" /></span>
                <div className="flex items-start gap-3">
                  <div className={cn("hidden h-10 w-10 shrink-0 place-items-center rounded-xl sm:grid", c)}><Icon className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{n.title}</p>
                      {n.unread && <Badge className="bg-primary/10 text-primary">New</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.desc}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>
    </AppShell>
  );
}
