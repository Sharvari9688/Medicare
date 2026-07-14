import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, Star, Filter, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/patient/doctors")({
  head: () => ({ meta: [{ title: "Find Doctors — MediCare" }] }),
  component: PatientDoctors,
});

function PatientDoctors() {
  const [q, setQ] = useState("");
  const [apiDoctors, setApiDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/patient/doctors")
      .then(data => setApiDoctors(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = apiDoctors.filter(d =>
    q === "" || d.name.toLowerCase().includes(q.toLowerCase()) || d.specialty.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell role="patient">
      <PageHeader title="Find doctors" subtitle="Search verified doctors, view profiles and book instantly." />

      <Card className="border-border p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              className="pl-9" 
              placeholder="Search by name, specialty or condition" 
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Button variant="outline"><Filter className="mr-1.5 h-4 w-4" /> Filters</Button>
        </div>
      </Card>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => (
            <Card key={d.id} className="flex flex-col border-border p-0 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <Avatar className="h-14 w-14"><AvatarFallback className={cn("font-semibold", d.color)}>{d.initials}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold">{d.name}</p>
                      {d.available ? <Badge className="bg-success/15 text-success">Available</Badge> : <Badge variant="secondary">Booked</Badge>}
                    </div>
                    <p className="text-sm text-primary">{d.specialty}</p>
                    <p className="text-xs text-muted-foreground">{d.qualification}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-warning text-warning" /><b className="text-foreground">{d.rating}</b>({d.reviews})</span>
                  <span>{d.experience}y experience</span>
                  <span>{d.languages.slice(0, 2).join(", ")}</span>
                </div>
                <p className="mt-3 text-xs text-muted-foreground line-clamp-2">{d.bio}</p>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border bg-muted/30 p-3">
                <p className="text-sm font-bold">₹{d.fee}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">Profile</Button>
                  <Button asChild size="sm" className="gradient-primary"><Link to="/patient/book">Book</Link></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
