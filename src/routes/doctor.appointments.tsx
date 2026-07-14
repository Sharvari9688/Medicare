import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Video, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const statusColor: Record<string, string> = {
  Scheduled: "bg-primary/15 text-primary",
  Completed: "bg-success/15 text-success",
  Cancelled: "bg-urgent/10 text-urgent",
};

function MeetLinkAction({ appointmentId, initialLink }: { appointmentId: number, initialLink?: string }) {
  const [link, setLink] = useState(initialLink || "");
  const [saved, setSaved] = useState(!!initialLink);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!link) return;
    setSaving(true);
    try {
      await apiFetch(`/doctor/appointments/${appointmentId}/meet-link`, {
        method: "PUT",
        body: JSON.stringify({ meetLink: link })
      });
      setSaved(true);
      setOpen(false);
      toast.success("Meeting link sent to patient.");
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setSaving(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button size="sm" variant={saved ? "default" : "ghost"} className={saved ? "bg-success hover:bg-success/90" : ""}>
          <Video className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Add Google Meet Link</h4>
            <p className="text-sm text-muted-foreground">Paste the meeting link for this patient.</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="meet-link">Meet URL</Label>
            <Input id="meet-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://meet.google.com/xyz" />
            <Button size="sm" onClick={handleSave} disabled={saving}>{saving ? "Sending..." : "Send Link"}</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const Route = createFileRoute("/doctor/appointments")({
  head: () => ({ meta: [{ title: "Today's Appointments — MediCare" }] }),
  component: DA,
});

function DA() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch("/doctor/appointments")
      .then(data => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const data = appointments.filter(a =>
    q === "" || `${a.pat_first} ${a.pat_last}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell role="doctor">
      <PageHeader title="Today's appointments" subtitle="Manage your queue and start consultations." />
      <Card className="mb-4 border-border p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search patient" value={q} onChange={e => setQ(e.target.value)} /></div>
          <Button variant="outline"><Filter className="mr-1.5 h-4 w-4" /> Filters</Button>
        </div>
      </Card>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Card className="border-border p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Symptoms</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No appointments today.</TableCell></TableRow>
              ) : data.map((a, i) => (
                <TableRow key={i}>
                  <TableCell className="font-semibold">{a.appointment_time}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{a.pat_first?.[0]}{a.pat_last?.[0]}</AvatarFallback></Avatar>
                      <div><p className="font-medium">{a.pat_first} {a.pat_last}</p><p className="text-xs text-muted-foreground">{a.gender}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[280px] truncate text-muted-foreground">{a.symptoms || "—"}</TableCell>
                  <TableCell><Badge className={cn(statusColor[a.status])}>{a.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <MeetLinkAction appointmentId={a.id} initialLink={a.meet_link} />
                      <Button size="sm" asChild className="gradient-primary"><Link to="/doctor/consultation">Consult</Link></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </AppShell>
  );
}
