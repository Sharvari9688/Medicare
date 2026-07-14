import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartPulse, Sparkles, Baby, Bone, Brain, Stethoscope, Smile, Eye, Plus, Edit2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Heart: HeartPulse, Sparkles, Baby, Bone, Brain, Stethoscope, Smile, Eye,
};

export const Route = createFileRoute("/admin/specializations")({
  head: () => ({ meta: [{ title: "Specializations — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: Sp,
});

function Sp() {
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/admin/specializations")
      .then(data => setSpecialties(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell role="admin">
      <PageHeader title="Specializations" subtitle="Configure specialties offered on the platform."
        actions={<Button className="gradient-primary"><Plus className="mr-1.5 h-4 w-4" /> Add specialty</Button>}
      />
      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : specialties.length === 0 ? (
        <p className="mt-8 text-center text-muted-foreground">No specializations found. Add one to get started.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {specialties.map(s => {
            const Icon = iconMap[s.icon] ?? Stethoscope;
            return (
              <Card key={s.id} className="border-border p-5">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
                <p className="mt-3 font-semibold">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.count ?? 0} specialists</p>
                <div className="mt-3 flex justify-end"><Button size="sm" variant="ghost"><Edit2 className="mr-1 h-3.5 w-3.5" /> Edit</Button></div>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
