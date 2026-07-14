import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Loader2, CalendarClock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/appointments")({
  head: () => ({ meta: [{ title: "Appointments — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AA,
});

const statusColor: Record<string, string> = {
  Completed: "bg-success/15 text-success",
  Cancelled: "bg-urgent/10 text-urgent",
  Scheduled: "bg-primary/10 text-primary",
};

function AA() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch("/admin/appointments")
      .then(data => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const data = appointments.filter(a =>
    q === "" ||
    a.patient_name?.toLowerCase().includes(q.toLowerCase()) ||
    a.doctor_name?.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell role="admin">
      <PageHeader title="Appointments" subtitle="Monitor all platform appointments in real-time." />
      <Card className="mb-4 border-border p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by patient or doctor" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </Card>
      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Card className="border-border p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No appointments found.</TableCell></TableRow>
              ) : data.map((a, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{a.patient_name}</TableCell>
                  <TableCell>Dr. {a.doctor_name}</TableCell>
                  <TableCell>{a.specialty}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-sm">
                      <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                      {a.appointment_date} · {a.appointment_time}
                    </span>
                  </TableCell>
                  <TableCell><Badge className={cn(statusColor[a.status])}>{a.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </AppShell>
  );
}
