import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sparkles, AlertTriangle, Loader2, RefreshCw, MessagesSquare, HeartPulse } from "lucide-react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/doctor/ai-summary")({
  head: () => ({ meta: [{ title: "AI Symptom Summary — MediCare" }] }),
  component: AI,
});

function AI() {
  const [state, setState] = useState<"loading" | "ready" | "error" | "idle">("idle");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApptId, setSelectedApptId] = useState<string>("");
  const [aiData, setAiData] = useState<any>(null);
  
  useEffect(() => {
    apiFetch("/doctor/appointments").then(data => {
        setAppointments(data);
        if (data.length > 0) {
            setSelectedApptId(data[0].id.toString());
        }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedApptId) {
        generateSummary(selectedApptId);
    }
  }, [selectedApptId]);

  const generateSummary = async (apptId: string) => {
      setState("loading");
      try {
          const data = await apiFetch(`/doctor/appointments/${apptId}/pre-ai-summary`);
          setAiData(data);
          setState("ready");
      } catch (error) {
          console.error(error);
          setState("error");
      }
  };

  const selectedAppt = appointments.find(a => a.id.toString() === selectedApptId);
  const urgency = aiData?.urgencyLevel?.toLowerCase() || "medium";

  return (
    <AppShell role="doctor">
      <PageHeader
        title="AI symptom summary"
        badge={<Badge className="gradient-ai text-ai-foreground"><Sparkles className="mr-1 h-3 w-3" /> AI</Badge>}
        subtitle="Generated before the consultation, reviewed by you before sharing."
        actions={
            <>
                <select 
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedApptId}
                    onChange={(e) => setSelectedApptId(e.target.value)}
                >
                    <option value="" disabled>Select Appointment</option>
                    {appointments.map(a => (
                        <option key={a.id} value={a.id}>
                            {a.pat_first} {a.pat_last} - {new Date(a.appointment_date).toLocaleDateString()} {a.appointment_time?.substring(0,5)}
                        </option>
                    ))}
                </select>
                <Button className="gradient-primary" onClick={() => selectedApptId && generateSummary(selectedApptId)} disabled={state === "loading" || !selectedApptId}>
                    <RefreshCw className="mr-1.5 h-4 w-4" /> Regenerate
                </Button>
            </>
        }
      />

      {selectedAppt && (
          <Card className="mb-4 flex items-center gap-4 border-border p-4">
            <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/10 text-primary font-semibold">{selectedAppt.pat_first?.[0]}{selectedAppt.pat_last?.[0]}</AvatarFallback></Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{selectedAppt.pat_first} {selectedAppt.pat_last} <span className="text-xs font-normal text-muted-foreground">· {selectedAppt.age}y · {selectedAppt.gender?.[0]}</span></p>
              <p className="text-xs text-muted-foreground">Appointment at {selectedAppt.appointment_time?.substring(0,5)}</p>
            </div>
            <Badge className="bg-primary/10 text-primary">Selected</Badge>
          </Card>
      )}

      {state === "loading" && (
        <Card className="border-border p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full gradient-ai text-ai-foreground animate-pulse-ring"><Loader2 className="h-6 w-6 animate-spin" /></div>
          <p className="mt-3 font-semibold">Generating AI Summary…</p>
          <div className="mx-auto mt-4 max-w-2xl space-y-2">{[1,2,3,4].map(i => <div key={i} className="h-3 shimmer rounded" />)}</div>
        </Card>
      )}

      {state === "error" && (
        <Card className="border-urgent/40 bg-urgent/5 p-8">
          <div className="flex items-start gap-4">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-urgent/15 text-urgent"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <h3 className="font-semibold">AI Summary Currently Unavailable</h3>
              <p className="text-sm text-muted-foreground">We hit a temporary snag generating this summary. Patient-reported symptoms are still visible below.</p>
              <Button className="mt-3 gradient-primary" size="sm" onClick={() => selectedApptId && generateSummary(selectedApptId)}>Retry</Button>
            </div>
          </div>
        </Card>
      )}

      {state === "ready" && aiData && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="relative overflow-hidden border-border p-6">
            <div className="absolute inset-x-0 top-0 h-1 gradient-ai" />
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-ai">AI status</p>
              <Badge className="bg-success/15 text-success">Completed</Badge>
              <Badge className="bg-warning/25 text-warning-foreground capitalize">Urgency: {urgency}</Badge>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Chief complaint</h3>
              <p className="mt-2 text-sm leading-relaxed">{aiData.chiefComplaint}</p>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">AI suggested questions</h3>
              <ul className="mt-3 space-y-2">
                {(aiData.questions || []).map((q: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 rounded-lg border border-border p-3">
                    <MessagesSquare className="mt-0.5 h-4 w-4 text-primary" />
                    <span className="text-sm">{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Patient symptoms (verbatim)</h3>
              <div className="mt-3 rounded-xl border border-border bg-muted/30 p-4 text-sm italic text-muted-foreground">
                "{selectedAppt?.symptoms || 'No symptoms provided.'}"
              </div>
            </div>
          </Card>

          <Card className="h-fit border-border p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><HeartPulse className="h-4 w-4 text-primary" /> Info</h3>
            <div className="mt-5 rounded-xl gradient-ai p-4 text-ai-foreground">
              <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Confidence</p>
              <p className="text-2xl font-bold">High</p>
              <p className="text-xs opacity-90">Please verify before charting.</p>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
