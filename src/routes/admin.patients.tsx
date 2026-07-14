import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/patients")({
  head: () => ({ meta: [{ title: "Patients — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AP,
});

function AP() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const loadPatients = () => {
    setLoading(true);
    apiFetch("/admin/patients")
      .then(data => setPatients(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this patient? This action cannot be undone.")) return;
    try {
      await apiFetch(`/admin/patients/${id}`, { method: "DELETE" });
      toast.success("Patient deleted successfully");
      loadPatients();
    } catch (err: any) {
      toast.error(err.toString());
    }
  };

  const data = patients.filter(p =>
    q === "" || `${p.first_name} ${p.last_name}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell role="admin">
      <PageHeader title="Patients" subtitle="Manage all patient accounts on the platform." />
      <Card className="mb-4 border-border p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search patients" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </Card>
      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Card className="border-border p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Gender</TableHead><TableHead>Blood Group</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No patients registered yet.</TableCell></TableRow>
              ) : data.map((p, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{p.first_name} {p.last_name}</TableCell>
                  <TableCell>{p.gender || "—"}</TableCell>
                  <TableCell>{p.blood_group || "—"}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell><Badge className="bg-success/15 text-success">Active</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
