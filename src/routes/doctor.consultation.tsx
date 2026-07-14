import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Save, HeartPulse, Pill, ClipboardList, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useState } from "react";

export const Route = createFileRoute("/doctor/consultation")({
  head: () => ({ meta: [{ title: "Consultation — MediCare" }] }),
  component: Cons,
});

function Cons() {
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [primary, setPrimary] = useState("I10 — Essential (primary) hypertension");
  const [secondary, setSecondary] = useState("");
  
  const handleSubmit = async () => {
    setLoading(true);
    try {
      await apiFetch("/doctor/consultation", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: 12, // Placeholder
          clinicalNotes: notes,
          primaryDiagnosis: primary,
          secondaryDiagnosis: secondary,
          vitals: { bp: "148/92", hr: 88, spo2: 97, temp: 36.8 },
          prescriptions: [{ medicineName: "Amlodipine 5mg", dosage: "1-0-1", duration: "30 days" }],
          followUpDate: "2026-07-10"
        })
      });
      toast.success("Visit submitted");
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell role="doctor">
      <PageHeader title="Consultation" subtitle="Rahul Kapoor · 42y · Cardiology follow-up"
        badge={<Badge className="bg-primary/10 text-primary">Live</Badge>}
        actions={<><Button variant="outline">Save draft</Button><Button disabled={loading} className="gradient-primary" onClick={handleSubmit}><Save className="mr-1.5 h-4 w-4" /> Submit visit</Button></>}
      />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr_320px]">
        {/* Patient info */}
        <Card className="h-fit border-border p-5">
          <div className="flex items-center gap-3">
            <Avatar className="h-14 w-14"><AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">RK</AvatarFallback></Avatar>
            <div><p className="font-semibold">Rahul Kapoor</p><p className="text-xs text-muted-foreground">42y · Male · O+</p></div>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-border py-2"><span className="text-muted-foreground">Allergies</span><span className="font-medium">Penicillin</span></div>
            <div className="flex justify-between border-b border-border py-2"><span className="text-muted-foreground">Conditions</span><span className="font-medium">HTN, Dyslipidemia</span></div>
            <div className="flex justify-between py-2"><span className="text-muted-foreground">Last visit</span><span className="font-medium">12 Jun</span></div>
          </div>
          <h4 className="mt-5 mb-2 flex items-center gap-2 text-sm font-semibold"><HeartPulse className="h-4 w-4 text-primary" /> Vitals</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[["BP","148/92"],["HR","88"],["SpO₂","97%"],["Temp","36.8°C"]].map(([k,v]) => (
              <div key={k as string} className="rounded-lg border border-border p-2"><p className="text-muted-foreground">{k}</p><p className="font-bold">{v}</p></div>
            ))}
          </div>
        </Card>

        {/* Notes editor */}
        <div className="space-y-6">
          <Card className="border-border p-6">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><ClipboardList className="h-4 w-4 text-primary" /> Clinical notes</h3>
            <Textarea rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Subjective observations, exam findings, tests ordered…" />
          </Card>

          <Card className="border-border p-6">
            <h3 className="mb-3 font-semibold">Diagnosis</h3>
            <Input placeholder="Primary diagnosis (ICD-10)" value={primary} onChange={(e) => setPrimary(e.target.value)} />
            <Input placeholder="Secondary diagnosis" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="mt-3" />
          </Card>

          <Card className="border-border p-6">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><Pill className="h-4 w-4 text-success" /> Prescription</h3>
            <div className="space-y-3">
              {[1,2].map((i) => (
                <div key={i} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
                  <Input placeholder="Medicine name" defaultValue={i === 1 ? "Amlodipine 5mg" : ""} />
                  <Input placeholder="Dosage" defaultValue={i === 1 ? "1-0-0" : ""} />
                  <Input placeholder="Duration" defaultValue={i === 1 ? "30 days" : ""} />
                  <Button variant="ghost" size="sm">×</Button>
                </div>
              ))}
              <Button variant="outline" size="sm">+ Add medicine</Button>
            </div>
          </Card>

          <Card className="border-border p-6">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><CalendarClock className="h-4 w-4 text-teal" /> Follow-up</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>Next visit</Label><Input type="date" defaultValue="2026-07-10" /></div>
              <div><Label>Instructions</Label><Input placeholder="e.g. Repeat BP log twice daily" /></div>
            </div>
          </Card>
        </div>

        {/* AI panel */}
        <Card className="relative h-fit overflow-hidden border-border p-5">
          <div className="absolute inset-x-0 top-0 h-1 gradient-ai" />
          <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-ai" /><h3 className="font-semibold">AI summary</h3><Badge className="ml-auto gradient-ai text-ai-foreground">Live</Badge></div>
          <p className="mt-3 text-sm leading-relaxed">Progressive exertional chest tightness with likely angina, positive family history. Suggest ECG + lipid re-check. Consider stress test if symptoms escalate.</p>
          <div className="mt-4 rounded-xl border border-border p-3 text-xs text-muted-foreground">
            <p className="mb-1 font-semibold text-foreground">Suggested actions</p>
            <ul className="list-disc pl-5 space-y-1"><li>Order ECG</li><li>Repeat lipid profile</li><li>Follow-up in 4 weeks</li></ul>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
