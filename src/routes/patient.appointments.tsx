import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Download, CalendarClock, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/patient/appointments")({
  head: () => ({ meta: [{ title: "My Appointments — MediCare" }] }),
  component: Appts,
});

const statusColor: Record<string, string> = {
  Completed: "bg-success/15 text-success",
  Cancelled: "bg-urgent/10 text-urgent",
  Scheduled: "bg-primary/10 text-primary",
};

function Appts() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "Scheduled" | "Completed" | "Cancelled">("all");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/patient/appointments")
      .then(data => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const data = appointments.filter(a =>
    (filter === "all" || a.status === filter) &&
    (q === "" || `${a.doc_name}`.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <AppShell role="patient">
      <PageHeader
        title="Appointment history"
        subtitle="Search, filter and download your visit records."
        actions={<Button variant="outline"><Download className="mr-1.5 h-4 w-4" /> Download report</Button>}
      />

      <Card className="border-border p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by doctor name" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="Scheduled">Upcoming</TabsTrigger>
              <TabsTrigger value="Completed">Completed</TabsTrigger>
              <TabsTrigger value="Cancelled">Cancelled</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>

      {loading ? (
        <div className="mt-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="mt-6 grid gap-4 md:hidden">
            {data.map((a, i) => (
              <Card key={i} className="border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">Dr. {a.doc_name}</p>
                    <p className="text-sm text-primary">{a.specialty}</p>
                    <p className="mt-1 text-xs text-muted-foreground inline-flex items-center gap-1"><CalendarClock className="h-3 w-3" /> {a.appointment_date} · {a.appointment_time}</p>
                  </div>
                  <Badge className={cn(statusColor[a.status])}>{a.status}</Badge>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop table */}
          <Card className="mt-6 hidden border-border p-0 md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No appointments found.</TableCell></TableRow>
                ) : (
                  data.map((a, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">Dr. {a.doc_name}</TableCell>
                      <TableCell className="text-muted-foreground">{a.specialty}</TableCell>
                      <TableCell>{a.appointment_date}</TableCell>
                      <TableCell>{a.appointment_time}</TableCell>
                      <TableCell><Badge className={cn(statusColor[a.status])}>{a.status}</Badge></TableCell>
                      <TableCell className="text-right"><Button variant="ghost" size="sm">View</Button></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </AppShell>
  );
}
