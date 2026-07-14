import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Search, Plus, Calendar as CalendarIcon, Edit2, Trash2, AlertTriangle, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/leave")({
  head: () => ({ meta: [{ title: "Leave Management — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: LeaveManagement,
});

// Mock Leave Records
const initialLeaves: any[] = [];

function LeaveManagement() {
  const [leaves, setLeaves] = useState<any[]>(initialLeaves);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  
  // Mark Leave Form State
  const [isMarkOpen, setIsMarkOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  
  const [formDoc, setFormDoc] = useState("");
  const [formDate, setFormDate] = useState<Date | undefined>(new Date());
  const [formType, setFormType] = useState("Personal");
  const [formDuration, setFormDuration] = useState("Full-day");
  const [formReason, setFormReason] = useState("");

  const filteredLeaves = leaves.filter(l => (l.doctor_name || l.doctorName || "").toLowerCase().includes(search.toLowerCase()));

  const transformLeaves = (data: any[]) => {
    return data.map(l => ({
      id: l.id,
      doctorName: l.doctor_name || l.doctorName,
      date: new Date(l.leave_date || l.date),
      type: l.leave_type || l.type,
      duration: l.duration,
      reason: l.reason,
      appointments: l.cancelledAppointments || l.appointments || 0
    }));
  };

  // Load leaves and doctors from API on mount
  useEffect(() => {
    apiFetch("/admin/leaves").then(data => setLeaves(transformLeaves(data))).catch(console.error);
    apiFetch("/admin/doctors").then(data => setDoctorsList(data)).catch(console.error);
  }, []);

  const checkAffectedAppointments = () => 0; // Real check done server-side

  const handleMarkLeaveClick = () => {
    if (!formDoc || !formDate) {
      toast.error("Please select a doctor and date.");
      return;
    }
    saveLeave();
  };

  const saveLeave = async () => {
    if (!formDate) return;
    try {
      const res = await apiFetch("/admin/leaves", {
        method: "POST",
        body: JSON.stringify({
          doctorId: Number(formDoc),
          date: formDate.toISOString().split("T")[0],
          type: formType,
          duration: formDuration,
          reason: formReason
        })
      });
      if (res.cancelledAppointments > 0) {
        setIsAlertOpen(false);
        toast.warning(`Leave marked. ${res.cancelledAppointments} appointment(s) cancelled.`);
      } else {
        toast.success("Leave marked successfully");
      }
      // Refresh leaves
      apiFetch("/admin/leaves").then(data => setLeaves(transformLeaves(data)));
      setIsMarkOpen(false);
      setFormDoc("");
      setFormReason("");
    } catch (err: any) {
      toast.error(err.toString());
    }
  };

  const deleteLeave = async (id: string) => {
    try {
      await apiFetch(`/admin/leaves/${id}`, { method: "DELETE" });
      setLeaves(leaves.filter(l => l.id !== id));
      toast.success("Leave record deleted");
    } catch (err: any) {
      toast.error(err.toString());
    }
  };

  return (
    <AppShell role="admin">
      <PageHeader 
        title="Leave management" 
        subtitle="Track doctor availability, manage absences, and handle affected appointments." 
        actions={
          <Dialog open={isMarkOpen} onOpenChange={setIsMarkOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary">
                <Plus className="mr-1.5 h-4 w-4" /> Mark leave
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Mark Doctor Leave</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Doctor</Label>
                  <Select value={formDoc} onValueChange={setFormDoc}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent>
                      {doctorsList.map(d => (
                        <SelectItem key={d.id} value={String(d.id)}>Dr. {d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>Date</Label>
                    <div className="rounded-md border border-border p-2 flex justify-center bg-background">
                      <Calendar 
                        mode="single" 
                        selected={formDate} 
                        onSelect={setFormDate} 
                        className="pointer-events-auto"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="grid gap-2">
                      <Label>Leave Type</Label>
                      <Select value={formType} onValueChange={setFormType}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Sick Leave">Sick Leave</SelectItem>
                          <SelectItem value="Personal">Personal</SelectItem>
                          <SelectItem value="Conference">Conference</SelectItem>
                          <SelectItem value="Vacation">Vacation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label>Duration</Label>
                      <Select value={formDuration} onValueChange={setFormDuration}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Full-day">Full-day</SelectItem>
                          <SelectItem value="Half-day (Morning)">Half-day (Morning)</SelectItem>
                          <SelectItem value="Half-day (Evening)">Half-day (Evening)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-2">
                      <Label>Reason</Label>
                      <Textarea 
                        rows={3} 
                        placeholder="Brief reason for leave..." 
                        value={formReason}
                        onChange={(e) => setFormReason(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsMarkOpen(false)}>Cancel</Button>
                <Button className="gradient-primary" onClick={handleMarkLeaveClick}>Save Leave</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Warning Alert Dialog */}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-urgent" />
              Appointments Affected
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              The selected doctor has <strong>{checkAffectedAppointments()} appointments</strong> scheduled on this date.
              <br /><br />
              <span className="text-sm text-muted-foreground">
                Marking this leave will automatically cancel these appointments and notify the respective patients to reschedule. Proceed?
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={saveLeave} className="bg-urgent text-urgent-foreground hover:bg-urgent/90">
              Confirm & Cancel Appointments
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        
        {/* Left Side: Table & Filters */}
        <div className="space-y-4">
          <Card className="border-border p-4 flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input 
                className="pl-9" 
                placeholder="Search by doctor name..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </Card>

          <Card className="border-border p-0 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type & Duration</TableHead>
                  <TableHead>Affected</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeaves.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                      No leave records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeaves.map((leave) => (
                    <TableRow key={leave.id}>
                      <TableCell className="font-medium">
                        {leave.doctorName}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                          {format(leave.date, "MMM dd, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-sm">{leave.type}</span>
                          <span className="text-xs text-muted-foreground">{leave.duration}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {leave.appointments > 0 ? (
                          <Badge variant="outline" className="text-urgent border-urgent/30 bg-urgent/10">
                            {leave.appointments} appts
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-urgent"
                          onClick={() => deleteLeave(leave.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </div>

        {/* Right Side: Monthly Calendar View */}
        <div className="space-y-4">
          <Card className="border-border p-5">
            <h3 className="mb-4 font-semibold flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Leave Calendar
            </h3>
            <div className="flex justify-center bg-muted/30 rounded-xl p-3 border border-border">
              <Calendar 
                mode="multiple" 
                selected={leaves.map(l => l.date)} 
                month={selectedMonth}
                onMonthChange={setSelectedMonth}
                className="pointer-events-auto"
                modifiers={{
                  leave: leaves.map(l => l.date)
                }}
                modifiersStyles={{
                  leave: { backgroundColor: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--primary))', fontWeight: 'bold' }
                }}
              />
            </div>
            
            <div className="mt-5 space-y-3">
              <p className="text-sm font-semibold border-b border-border pb-2">
                Leaves in {format(selectedMonth, "MMMM yyyy")}
              </p>
              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
                {leaves
                  .filter(l => l.date.getMonth() === selectedMonth.getMonth() && l.date.getFullYear() === selectedMonth.getFullYear())
                  .sort((a, b) => a.date.getTime() - b.date.getTime())
                  .map(l => (
                    <div key={l.id + "-cal"} className="text-xs p-2 rounded-lg border border-border bg-background flex justify-between items-start">
                      <div>
                        <p className="font-medium text-foreground">{l.doctorName}</p>
                        <p className="text-muted-foreground mt-0.5">{l.type} ({l.duration})</p>
                      </div>
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/20 shrink-0">
                        {format(l.date, "MMM dd")}
                      </Badge>
                    </div>
                  ))}
                  {leaves.filter(l => l.date.getMonth() === selectedMonth.getMonth()).length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No leaves this month.</p>
                  )}
              </div>
            </div>
          </Card>
        </div>

      </div>
    </AppShell>
  );
}
