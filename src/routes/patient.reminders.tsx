import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Sun, Cloud, Moon, Check, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export const Route = createFileRoute("/patient/reminders")({
  head: () => ({ meta: [{ title: "Medication Reminders — MediCare" }] }),
  component: Reminders,
});

type Status = "completed" | "pending" | "missed";
const timeline: { time: string; slot: "morning" | "afternoon" | "night"; med: string; status: Status }[] = [
  { time: "08:00", slot: "morning", med: "Atorvastatin 10mg", status: "completed" },
  { time: "08:30", slot: "morning", med: "Amlodipine 5mg", status: "completed" },
  { time: "13:00", slot: "afternoon", med: "Metformin 500mg", status: "pending" },
  { time: "20:00", slot: "night", med: "Atorvastatin 10mg", status: "pending" },
  { time: "21:00", slot: "night", med: "Vitamin D3", status: "missed" },
];

const statusMap: Record<Status, { color: string; icon: React.ComponentType<{ className?: string }>; label: string }> = {
  completed: { color: "bg-success/15 text-success", icon: Check, label: "Taken" },
  pending: { color: "bg-warning/20 text-warning-foreground", icon: Clock, label: "Pending" },
  missed: { color: "bg-urgent/10 text-urgent", icon: X, label: "Missed" },
};
const slotIcon = { morning: Sun, afternoon: Cloud, night: Moon };

function Reminders() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  return (
    <AppShell role="patient">
      <PageHeader title="Medication reminders" subtitle="A calm daily rhythm for your care." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Today's timeline</h3>
          <ol className="relative space-y-4 border-l-2 border-border pl-6">
            {timeline.map((t) => {
              const S = statusMap[t.status];
              const SlotIcon = slotIcon[t.slot];
              return (
                <li key={t.time + t.med} className="relative">
                  <span className={cn("absolute -left-[27px] grid h-5 w-5 place-items-center rounded-full ring-4 ring-background", S.color)}><S.icon className="h-3 w-3" /></span>
                  <Card className="border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground"><SlotIcon className="h-3.5 w-3.5" /> {t.slot}</div>
                        <p className="mt-1 font-semibold">{t.med}</p>
                        <p className="text-xs text-muted-foreground">Scheduled at {t.time}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={S.color}>{S.label}</Badge>
                        {t.status === "pending" && <Button size="sm" className="gradient-primary">Mark taken</Button>}
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ol>
        </Card>

        <Card className="h-fit border-border p-4">
          <h3 className="mb-3 text-sm font-semibold">Calendar view</h3>
          <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg pointer-events-auto" />
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-success" /> Fully taken (5 days)</div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-warning" /> Partial (2 days)</div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-urgent" /> Missed (1 day)</div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
