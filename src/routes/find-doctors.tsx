import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PublicNavbar, PublicFooter } from "@/components/public-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Star, MapPin, Filter, SlidersHorizontal, Loader2 } from "lucide-react";
import { specialties } from "@/lib/mock-data";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/find-doctors")({
  head: () => ({ meta: [{ title: "Find Doctors — MediCare" }, { name: "description", content: "Search verified doctors by specialty, experience and rating." }] }),
  component: Find,
});

function Find() {
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("all");
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/doctors", { requiresAuth: false })
      .then(data => setDoctors(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter(d =>
    (spec === "all" || d.specialty === spec) &&
    (q === "" || d.name.toLowerCase().includes(q.toLowerCase()) || d.specialty.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="min-h-screen">
      <PublicNavbar />

      <section className="gradient-hero border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">Find your care</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">500+ verified doctors across specialties</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">Filter by specialty, experience, rating and availability. Book in under a minute.</p>

          <Card className="mt-6 grid gap-3 rounded-2xl border-border p-4 shadow-card md:grid-cols-[1fr_1fr_1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Doctor name" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select value={spec} onValueChange={setSpec}>
              <SelectTrigger><SelectValue placeholder="Specialty" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All specialties</SelectItem>
                {specialties.map((s) => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                {doctors.map((d) => <SelectItem key={d.specialty} value={d.specialty}>{d.specialty}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Location" />
            </div>
            <Button className="gradient-primary"><SlidersHorizontal className="mr-1.5 h-4 w-4" /> Filters</Button>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <Card className="border-border p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold"><Filter className="h-4 w-4" /> Filters</h3>
            {[
              { title: "Experience", opts: ["0–5 years", "5–10 years", "10+ years"] },
              { title: "Rating", opts: ["4.5+", "4.0+", "3.5+"] },
              { title: "Availability", opts: ["Today", "Tomorrow", "This week"] },
              { title: "Consult fee", opts: ["₹0 – 500", "₹500 – 1000", "₹1000+"] },
            ].map((g) => (
              <div key={g.title} className="border-t border-border py-4 first:border-t-0 first:pt-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g.title}</p>
                <div className="space-y-2">
                  {g.opts.map((o) => (
                    <label key={o} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="accent-primary" />{o}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </aside>

        <div>
          <p className="mb-4 text-sm text-muted-foreground">Showing <b className="text-foreground">{filtered.length}</b> doctors</p>
          {loading ? (
             <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((d) => (
              <Card key={d.id} className="flex flex-col overflow-hidden border-border p-0 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-start gap-4 p-5">
                  <Avatar className="h-16 w-16"><AvatarFallback className={cn("text-lg font-semibold", d.color)}>{d.initials}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold">{d.name}</h3>
                      {d.available ? <Badge className="bg-success/15 text-success">Available today</Badge> : <Badge variant="secondary">Booked</Badge>}
                    </div>
                    <p className="text-sm text-primary">{d.specialty}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{d.qualification}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-warning text-warning" /><b className="text-foreground">{d.rating}</b>({d.reviews})</span>
                      <span>· {d.experience}y experience</span>
                      <span>· {d.languages.join(", ")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border bg-muted/30 p-4">
                  <div><p className="text-xs text-muted-foreground">Consultation fee</p><p className="font-bold">₹{d.fee}</p></div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">View profile</Button>
                    <Button asChild size="sm" className="gradient-primary"><Link to="/patient/book">Book</Link></Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
