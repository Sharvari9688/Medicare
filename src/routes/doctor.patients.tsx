import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/doctor/patients")({
  head: () => ({ meta: [{ title: "Patient History — MediCare" }] }),
  component: PL,
});

function PL() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch("/doctor/patients")
      .then(data => setPatients(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const data = patients.filter(p =>
    q === "" ||
    (p.first_name + " " + p.last_name).toLowerCase().includes(q.toLowerCase()) ||
    (p.name && p.name.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <AppShell role="doctor">
      <PageHeader title="Patient history" subtitle="Search your patient records." />
      <Card className="mb-4 border-border p-4">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search patients by name, condition or ID" value={q} onChange={e => setQ(e.target.value)} /></div>
      </Card>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.length === 0 ? (
            <p className="col-span-full text-center text-muted-foreground py-8">No patients found.</p>
          ) : data.map((p) => {
            const name = p.name || `${p.first_name} ${p.last_name}`;
            return (
          <Card key={p.id} className="border-border p-5">
            <div className="flex items-start gap-3">
              <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/10 text-primary font-semibold">{name.split(" ").map((x: string) => x[0]).join("").substring(0,2)}</AvatarFallback></Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{name}</p>
                <p className="text-xs text-muted-foreground">{p.age || "?"}y · {p.gender || "Unknown"}</p>
              </div>
              <Badge className="bg-primary/10 text-primary">{p.condition || "General"}</Badge>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Last visit: <b className="text-foreground">{p.lastVisit || "Recent"}</b></span>
              <Button variant="outline" size="sm">Open chart</Button>
            </div>
          </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
