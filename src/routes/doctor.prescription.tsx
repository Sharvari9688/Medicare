import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pill, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/doctor/prescription")({
  head: () => ({ meta: [{ title: "New Prescription — MediCare" }] }),
  component: DP,
});

function DP() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApptId, setSelectedApptId] = useState<string>("");
  const [medicines, setMedicines] = useState([{ medicineName: "", dosage: "", duration: "", instructions: "" }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch("/doctor/appointments").then(data => {
      // Filter pending/scheduled appointments
      const pending = data.filter((a: any) => a.status !== 'Completed' && a.status !== 'Cancelled');
      setAppointments(pending);
      if (pending.length > 0) setSelectedApptId(pending[0].id.toString());
    }).catch(console.error);
  }, []);

  const handleAddMed = () => {
    setMedicines([...medicines, { medicineName: "", dosage: "", duration: "", instructions: "" }]);
  };

  const handleMedChange = (index: number, field: string, value: string) => {
    const newMeds = [...medicines];
    newMeds[index] = { ...newMeds[index], [field]: value };
    setMedicines(newMeds);
  };

  const handleRemoveMed = (index: number) => {
    const newMeds = [...medicines];
    newMeds.splice(index, 1);
    setMedicines(newMeds);
  };

  const handleSubmit = async () => {
    if (!selectedApptId) return toast.error("Please select a patient appointment.");
    const validMeds = medicines.filter(m => m.medicineName.trim() !== "");
    if (validMeds.length === 0) return toast.error("Please add at least one medicine.");

    setLoading(true);
    try {
      await apiFetch("/doctor/consultation", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: parseInt(selectedApptId),
          clinicalNotes: "",
          primaryDiagnosis: "",
          secondaryDiagnosis: "",
          vitals: {},
          followUpDate: null,
          prescriptions: validMeds
        })
      });
      toast.success("Prescription sent to patient successfully!");
      setMedicines([{ medicineName: "", dosage: "", duration: "", instructions: "" }]);
      
      // Remove from list
      const newAppts = appointments.filter(a => a.id.toString() !== selectedApptId);
      setAppointments(newAppts);
      setSelectedApptId(newAppts.length > 0 ? newAppts[0].id.toString() : "");
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell role="doctor">
      <PageHeader title="Create prescription" subtitle="Compose, review and share prescriptions with your patient." />
      <Card className="border-border p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-2 block">Patient Appointment</Label>
            <Select value={selectedApptId} onValueChange={setSelectedApptId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a pending appointment" />
              </SelectTrigger>
              <SelectContent>
                {appointments.map(a => (
                  <SelectItem key={a.id} value={a.id.toString()}>
                    {a.pat_first} {a.pat_last} ({a.appointment_time})
                  </SelectItem>
                ))}
                {appointments.length === 0 && (
                  <SelectItem value="none" disabled>No pending appointments found</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          <div><Label className="mb-2 block">Date</Label><Input type="date" defaultValue={new Date().toISOString().split('T')[0]} readOnly /></div>
        </div>
        
        <h3 className="mt-6 mb-3 flex items-center gap-2 font-semibold"><Pill className="h-4 w-4 text-success" /> Medicines</h3>
        <div className="space-y-3">
          {medicines.map((m, i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="grid flex-1 gap-3 sm:grid-cols-[2fr_1fr_1fr_2fr]">
                <Input placeholder="Medicine name" value={m.medicineName} onChange={e => handleMedChange(i, 'medicineName', e.target.value)} />
                <Input placeholder="Dosage e.g. 1-0-1" value={m.dosage} onChange={e => handleMedChange(i, 'dosage', e.target.value)} />
                <Input placeholder="Duration" value={m.duration} onChange={e => handleMedChange(i, 'duration', e.target.value)} />
                <Input placeholder="Instructions" value={m.instructions} onChange={e => handleMedChange(i, 'instructions', e.target.value)} />
              </div>
              <Button variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => handleRemoveMed(i)} disabled={medicines.length === 1}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" className="mt-3" onClick={handleAddMed}><Plus className="mr-1.5 h-4 w-4" /> Add medicine</Button>
        
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline">Save draft</Button>
          <Button className="gradient-primary" onClick={handleSubmit} disabled={loading}>{loading ? "Sending..." : "Send to patient"}</Button>
        </div>
      </Card>
    </AppShell>
  );
}
