import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader, StatCard } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, CheckCircle2, Clock, CalendarClock, Sparkles, Loader2 } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/doctor/")({
  head: () => ({ meta: [{ title: "Doctor Dashboard — MediCare" }] }),
  component: DDash,
});

const CHART_PLACEHOLDER = [
  { day: "Mon", count: 0 }, { day: "Tue", count: 0 }, { day: "Wed", count: 0 },
  { day: "Thu", count: 0 }, { day: "Fri", count: 0 }, { day: "Sat", count: 0 }, { day: "Sun", count: 0 },
];

const statusColor: Record<string, string> = {
  Scheduled: "bg-primary/10 text-primary",
  Completed: "bg-success/15 text-success",
  Cancelled: "bg-urgent/10 text-urgent",
};

function DDash() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/doctor/appointments")
      .then(data => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const completed = appointments.filter(a => a.status === "Completed").length;
  const scheduled = appointments.filter(a => a.status === "Scheduled").length;

  return (
    <AppShell role="doctor">
      <PageHeader
        title="Doctor Dashboard"
        subtitle="Here's your schedule and clinical activity for today."
        actions={<><Button variant="outline"><Sparkles className="mr-1.5 h-4 w-4 text-ai" /> AI queue</Button><Button asChild className="gradient-primary"><Link to="/doctor/consultation">Start consultation</Link></Button></>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Today's patients" value={appointments.length} hint="Assigned to you" tone="primary" />
        <StatCard icon={CheckCircle2} label="Completed visits" value={completed} hint="All time" tone="success" />
        <StatCard icon={Clock} label="Pending visits" value={scheduled} hint="Needs attention" tone="warning" />
        <StatCard icon={CalendarClock} label="Total appointments" value={appointments.length} hint="Today" tone="teal" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="col-span-2 border-border p-6">
          <h3 className="text-lg font-semibold">This week</h3>
          <p className="text-xs text-muted-foreground">Appointment volume</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={CHART_PLACEHOLDER} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-border p-6">
          <h3 className="mb-4 font-semibold">Today's queue</h3>
          {loading ? (
            <div className="flex h-48 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : appointments.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">No appointments today.</p>
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 5).map((a, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                      {a.pat_first?.[0]}{a.pat_last?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.pat_first} {a.pat_last}</p>
                    <p className="text-xs text-muted-foreground">{a.appointment_time}</p>
                  </div>
                  <Badge className={statusColor[a.status] ?? ""}>{a.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
