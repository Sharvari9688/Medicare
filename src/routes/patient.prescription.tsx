import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill, Sun, Cloud, Moon, Bell, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/patient/prescription")({
  head: () => ({ meta: [{ title: "Prescription — MediCare" }] }),
  component: Prescription,
});

function Prescription() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/patient/prescriptions")
      .then((data) => setPrescriptions(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell role="patient">
      <PageHeader title="Current prescription" subtitle={prescriptions.length > 0 ? "Latest issued prescriptions" : ""}
      />

      {loading ? (
        <div className="mt-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : prescriptions.length === 0 ? (
        <Card className="border-border p-12 flex flex-col items-center text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-muted/50 mb-4">
            <Pill className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold">No Prescriptions Found</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md">You don't have any active prescriptions yet. They will appear here once a doctor prescribes them for you.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
          {prescriptions.map((m) => (
            <Card key={m.id} className="border-border p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-success/15 text-success"><Pill className="h-5 w-5" /></div>
                  <div>
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-sm text-muted-foreground">{m.dosage} · {m.instructions}</p>
                  </div>
                </div>
                <Badge className="bg-primary/10 text-primary">{m.duration}</Badge>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { icon: Sun, label: "Morning", on: m.morning },
                  { icon: Cloud, label: "Afternoon", on: m.afternoon },
                  { icon: Moon, label: "Night", on: m.night },
                ].map((s) => (
                  <div key={s.label} className={cn("flex flex-col items-center rounded-xl border p-3", s.on ? "border-primary/40 bg-primary/5" : "border-border bg-muted/30")}>
                    <s.icon className={cn("h-4 w-4", s.on ? "text-primary" : "text-muted-foreground")} />
                    <p className={cn("mt-1 text-xs font-medium", s.on ? "text-primary" : "text-muted-foreground")}>{s.label}</p>
                    <p className="text-[10px] text-muted-foreground">{s.on ? "1 dose" : "—"}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Bell className="h-3.5 w-3.5" /> Reminder active</span>
                <Button variant="ghost" size="sm">Manage</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
