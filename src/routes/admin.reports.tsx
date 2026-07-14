import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, StatCard } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Stethoscope, CalendarClock, IndianRupee, Download, TrendingUp } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { chartAppointments, chartRevenue } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: Rp,
});

function Rp() {
  return (
    <AppShell role="admin">
      <PageHeader title="Reports" subtitle="Operational analytics across the clinic network."
        actions={<Button variant="outline"><Download className="mr-1.5 h-4 w-4" /> Export</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total patients" value="12,486" tone="primary" />
        <StatCard icon={Stethoscope} label="Total doctors" value={54} tone="teal" />
        <StatCard icon={CalendarClock} label="Appointments (7d)" value="1,284" tone="success" />
        <StatCard icon={IndianRupee} label="Revenue (30d)" value="₹4.8L" hint="+12.4% MoM" tone="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="border-border p-6">
          <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">Patient growth</h3><span className="inline-flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3 w-3" /> +8.2%</span></div>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <AreaChart data={chartRevenue} margin={{ left: -20 }}>
                <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-teal)" stopOpacity={0.5} /><stop offset="100%" stopColor="var(--color-teal)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="value" stroke="var(--color-teal)" strokeWidth={3} fill="url(#pg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-border p-6">
          <h3 className="text-lg font-semibold">Appointments per day</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={chartAppointments} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[8,8,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
