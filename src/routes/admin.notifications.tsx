import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/notifications")({
  head: () => ({ meta: [{ title: "Notifications — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AN,
});

const items = [
  { i: CheckCircle2, c: "bg-success/15 text-success", t: "New doctor onboarded", d: "Dr. Neha Rao joined as Endocrinologist", time: "1h ago", u: true },
  { i: AlertTriangle, c: "bg-urgent/10 text-urgent", t: "System alert", d: "Email service latency detected", time: "3h ago", u: true },
  { i: Sparkles, c: "bg-ai/10 text-ai", t: "AI usage report", d: "1.2k summaries generated this week", time: "1d ago", u: false },
  { i: Bell, c: "bg-primary/10 text-primary", t: "Compliance", d: "Quarterly HIPAA report is due", time: "2d ago", u: false },
];

function AN() {
  return (
    <AppShell role="admin">
      <PageHeader title="Notifications" subtitle="Platform events and admin alerts." />
      <Card className="border-border p-3">
        <ul className="space-y-1">
          {items.map((n, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl p-3 hover:bg-muted/50">
              <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.c)}><n.i className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><p className="truncate font-semibold">{n.t}</p>{n.u && <Badge className="bg-primary/10 text-primary">New</Badge>}</div>
                <p className="text-sm text-muted-foreground">{n.d}</p>
              </div>
              <span className="text-xs text-muted-foreground">{n.time}</span>
            </li>
          ))}
        </ul>
      </Card>
    </AppShell>
  );
}
