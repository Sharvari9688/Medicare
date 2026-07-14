import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus, Edit2, Trash2, Filter, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/doctors")({
  head: () => ({ meta: [{ title: "Doctor Management — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: DM,
});

function DM() {
  const [q, setQ] = useState("");
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: "", specialty: "", email: "", password: "", phone: "", experience: "", fee: "", qualification: "" });

  const fetchDoctors = () => {
    apiFetch("/admin/doctors")
      .then(data => setDoctors(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleAdd = async () => {
    try {
      await apiFetch("/admin/doctors", {
        method: "POST",
        body: JSON.stringify({ ...form, experience: Number(form.experience), fee: Number(form.fee) })
      });
      toast.success("Doctor added successfully");
      setIsOpen(false);
      setForm({ name: "", specialty: "", email: "", password: "", phone: "", experience: "", fee: "", qualification: "" });
      fetchDoctors();
    } catch (err: any) {
      toast.error(err.toString());
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/admin/doctors/${id}`, { method: "DELETE" });
      toast.success("Doctor removed");
      setDoctors(prev => prev.filter(d => d.id !== id));
    } catch (err: any) {
      toast.error(err.toString());
    }
  };

  const data = doctors.filter(d => q === "" || `${d.name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <AppShell role="admin">
      <PageHeader title="Doctor management" subtitle="Add, edit and manage clinicians on the platform."
        actions={
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild><Button className="gradient-primary"><Plus className="mr-1.5 h-4 w-4" /> Add doctor</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add a new doctor</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Full name</Label><Input placeholder="Dr. Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label>Specialty</Label><Input placeholder="e.g. Cardiology" value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} /></div>
                <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div><Label>Password (for Login)</Label><Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
                <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                <div><Label>Qualification</Label><Input placeholder="e.g. MBBS, MD" value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} /></div>
                <div><Label>Experience (yrs)</Label><Input type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} /></div>
                <div><Label>Fee (₹)</Label><Input type="number" value={form.fee} onChange={e => setForm({ ...form, fee: e.target.value })} /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button className="gradient-primary" onClick={handleAdd}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="mb-4 border-border p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search by name or specialty" value={q} onChange={(e) => setQ(e.target.value)} /></div>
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
                <TableHead>Doctor</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No doctors found.</TableCell></TableRow>
              ) : data.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9"><AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">{d.name?.[0]}</AvatarFallback></Avatar>
                      <div><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.qualification}</p></div>
                    </div>
                  </TableCell>
                  <TableCell>{d.specialty}</TableCell>
                  <TableCell>{d.experience}y</TableCell>
                  <TableCell>₹{d.fee}</TableCell>
                  <TableCell><Badge className="bg-success/15 text-success">Active</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon"><Edit2 className="h-4 w-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-urgent" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove {d.name}?</AlertDialogTitle>
                          <AlertDialogDescription>This will deactivate the doctor's profile and cancel unfulfilled appointments.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(d.id)}>Remove</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
