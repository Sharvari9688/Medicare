import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader, StatCard } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Users, Stethoscope, CalendarClock, CalendarX, Loader2 } from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Dashboard — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AD,
});

const PIE_COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];
const CHART_PLACEHOLDER = [
  { day: "Mon", count: 0 }, { day: "Tue", count: 0 }, { day: "Wed", count: 0 },
  { day: "Thu", count: 0 }, { day: "Fri", count: 0 }, { day: "Sat", count: 0 }, { day: "Sun", count: 0 },
];
const PIE_PLACEHOLDER = [
  { name: "Cardiology", value: 1 }, { name: "Dermatology", value: 1 },
  { name: "Pediatrics", value: 1 }, { name: "Others", value: 1 },
];

function AD() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/admin/dashboard")
      .then(data => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell role="admin">
        <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </AppShell>
    );
  }

  return (
    <AppShell role="admin">
      <PageHeader title="Operations dashboard" subtitle="Overview of patients, doctors and clinic performance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total patients" value={stats?.totalPatients ?? 0} hint="Registered on platform" tone="primary" />
        <StatCard icon={Stethoscope} label="Active doctors" value={stats?.totalDoctors ?? 0} hint="Available clinicians" tone="teal" />
        <StatCard icon={CalendarClock} label="Total appointments" value={stats?.totalAppointments ?? 0} hint="All time" tone="success" />
        <StatCard icon={CalendarX} label="Total Revenue" value={`₹${stats?.totalRevenue ?? 0}`} hint="Platform earnings" tone="urgent" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="col-span-2 border-border p-6">
          <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">Appointment activity</h3><span className="text-xs text-muted-foreground">Last 7 days</span></div>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <LineChart data={CHART_PLACEHOLDER} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="count" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-border p-6">
          <h3 className="text-lg font-semibold">Specialty mix</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={PIE_PLACEHOLDER} dataKey="value" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {PIE_PLACEHOLDER.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
