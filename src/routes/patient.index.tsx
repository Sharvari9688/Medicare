import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader, StatCard } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  CalendarClock, FileText, Pill, Sparkles, CalendarPlus, Video, MapPin, Loader2,
  ChevronLeft, ChevronRight, Stethoscope,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/patient/")({
  head: () => ({ meta: [{ title: "Patient Dashboard — MediCare" }] }),
  component: PatientDashboard,
});

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function AppointmentCalendar({ appointments }: { appointments: any[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  // Build a lookup: "YYYY-MM-DD" -> appointment[]
  const apptMap: Record<string, any[]> = {};
  appointments.forEach(a => {
    const d = new Date(a.appointment_date);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if (!apptMap[key]) apptMap[key] = [];
    apptMap[key].push(a);
  });

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const statusColor: Record<string, string> = {
    Scheduled: "bg-primary text-primary-foreground",
    Completed: "bg-success/80 text-white",
    Cancelled: "bg-urgent/80 text-white",
  };

  return (
    <Card className="border-border p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold">Appointment Calendar</h3>
          <p className="text-xs text-muted-foreground">Your appointments at a glance</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={goToday}>Today</Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="min-w-[140px] text-center text-sm font-semibold">{MONTHS[month]} {year}</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px rounded-xl overflow-hidden border border-border bg-border">
        {DAYS.map(d => (
          <div key={d} className="bg-muted/50 py-2 text-center text-xs font-semibold text-muted-foreground">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} className="bg-card min-h-[80px]" />;

          const key = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayAppts = apptMap[key] || [];
          const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

          return (
            <div key={key} className={cn("bg-card min-h-[80px] p-1.5 transition-colors relative", isToday && "bg-primary/5")}>
              <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                isToday ? "bg-primary text-primary-foreground" : "text-foreground"
              )}>{day}</span>
              <div className="mt-0.5 space-y-0.5">
                {dayAppts.map((a, idx) => (
                  <div key={idx} className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-tight truncate", statusColor[a.status] || "bg-muted text-muted-foreground")}
                    title={`Dr. ${a.doc_name} - ${a.appointment_time?.substring(0,5)} (${a.status})`}
                  >
                    <Stethoscope className="inline h-2.5 w-2.5 mr-0.5" />
                    {a.appointment_time?.substring(0,5)} Dr. {a.doc_name?.split(' ')[0]}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Scheduled</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success/80" /> Completed</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-urgent/80" /> Cancelled</span>
      </div>
    </Card>
  );
}

function PatientDashboard() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/patient/dashboard"),
      apiFetch("/patient/appointments"),
    ]).then(([dash, appts]) => {
      setDashboard(dash);
      setAppointments(appts);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.find(a => a.status === "Scheduled");

  if (loading) {
    return (
      <AppShell role="patient">
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="patient">
      <PageHeader
        title="Patient Dashboard"
        subtitle="Here's a quick look at your health today."
        actions={
          <>
            <Button variant="outline" asChild><Link to="/patient/summary"><Sparkles className="mr-1.5 h-4 w-4 text-ai" /> AI Summary</Link></Button>
            <Button asChild className="gradient-primary"><Link to="/patient/book"><CalendarPlus className="mr-1.5 h-4 w-4" /> Book</Link></Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={CalendarClock} label="Upcoming Appointment" value={upcoming ? new Date(upcoming.appointment_date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) : "None"} hint={upcoming ? `Dr. ${upcoming.doc_name}` : "No upcoming"} tone="primary" />
        <StatCard icon={FileText} label="Total Appointments" value={appointments.length} hint="All time" tone="teal" />
        <StatCard icon={Pill} label="Scheduled" value={appointments.filter(a => a.status === "Scheduled").length} hint="Active bookings" tone="success" />
      </div>

      {upcoming && (
        <div className="mt-6">
          <Card className="border-border p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Upcoming appointment</h3>
              <Badge className="bg-success/15 text-success">Confirmed</Badge>
            </div>
            <div className="grid gap-6 md:grid-cols-[auto_1fr_auto]">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary/15 text-primary text-xl font-semibold">
                  {upcoming.doc_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">Dr. {upcoming.doc_name}</p>
                <p className="text-sm text-primary">{upcoming.specialty}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-4 w-4" />{new Date(upcoming.appointment_date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'})} · {upcoming.appointment_time?.substring(0,5)}</span>
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />MediCare Clinic</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="sm" className="gradient-primary" onClick={() => { if (upcoming.meet_link) window.open(upcoming.meet_link, '_blank'); else toast.info("Doctor hasn't provided a meet link yet."); }}><Video className="mr-1.5 h-4 w-4" /> Join</Button>
                <Button size="sm" variant="outline">Reschedule</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-6">
        <AppointmentCalendar appointments={appointments} />
      </div>
    </AppShell>
  );
}
