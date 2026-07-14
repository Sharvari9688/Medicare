import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/admin/patients")({
  head: () => ({ meta: [{ title: "Patients — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AP,
});

function AP() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch("/admin/patients")
      .then(data => setPatients(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Gender</TableHead><TableHead>Blood Group</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No patients registered yet.</TableCell></TableRow>
              ) : data.map((p, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{p.first_name} {p.last_name}</TableCell>
                  <TableCell>{p.gender || "—"}</TableCell>
                  <TableCell>{p.blood_group || "—"}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell><Badge className="bg-success/15 text-success">Active</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </AppShell>
  );
}
