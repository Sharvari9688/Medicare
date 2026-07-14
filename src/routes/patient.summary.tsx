import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles, Pill, Loader2, FileX, AlertTriangle
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/patient/summary")({
  head: () => ({ meta: [{ title: "AI Visit Summary — MediCare" }] }),
  component: Summary,
});

function Summary() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApptId, setSelectedApptId] = useState<string>("");
  const [aiSummaryState, setAiSummaryState] = useState<"loading" | "ready" | "error" | "idle">("idle");
  const [aiSummaryData, setAiSummaryData] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      apiFetch("/patient/appointments"),
      apiFetch("/patient/prescriptions"),
    ]).then(([appts, presc]) => {
      const completed = appts.filter((a: any) => a.status === "Completed");
      setAppointments(completed);
      setPrescriptions(presc);
      if (completed.length > 0) {
          setSelectedApptId(completed[completed.length - 1].id.toString());
      }
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
      if (selectedApptId) {
          generateSummary(selectedApptId);
      }
  }, [selectedApptId]);

  const generateSummary = async (apptId: string) => {
      setAiSummaryState("loading");
      try {
          const data = await apiFetch(`/patient/appointments/${apptId}/post-ai-summary`);
          setAiSummaryData(data.summary);
          setAiSummaryState("ready");
      } catch (error) {
          console.error(error);
          setAiSummaryState("error");
      }
  };

  const selectedVisit = appointments.find(a => a.id.toString() === selectedApptId);
  const visitPrescriptions = prescriptions.filter(p => selectedVisit && new Date(p.appointment_date).getTime() === new Date(selectedVisit.appointment_date).getTime());

  if (loading) {
    return (
      <AppShell role="patient">
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="patient">
      <PageHeader
        title="AI visit summary"
        badge={<Badge className="gradient-ai text-ai-foreground"><Sparkles className="mr-1 h-3 w-3" /> AI</Badge>}
        subtitle="Plain-language recap of your last visit."
        actions={
          <>
            {appointments.length > 0 && (
                <select 
                    className="flex h-10 w-full md:w-64 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedApptId}
                    onChange={(e) => setSelectedApptId(e.target.value)}
                >
                    <option value="" disabled>Select Visit</option>
                    {appointments.map(a => (
                        <option key={a.id} value={a.id}>
                            Dr. {a.doc_name} - {new Date(a.appointment_date).toLocaleDateString()}
                        </option>
                    ))}
                </select>
            )}
          </>
        }
      />

      {!selectedVisit ? (
        <Card className="border-border p-12 flex flex-col items-center text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-muted/50 mb-4">
            <FileX className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold">No Visit Summary Available</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md">
            Visit summaries will be generated after your completed appointments. Book an appointment and consult with a doctor to see your summary here.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="relative overflow-hidden border-border p-6">
            <div className="absolute inset-x-0 top-0 h-1 gradient-ai" />
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl gradient-ai text-ai-foreground shadow-soft"><Sparkles className="h-5 w-5" /></div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-ai">AI generated</p>
                <h2 className="text-2xl font-bold">Your visit with Dr. {selectedVisit.doc_name}</h2>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedVisit.appointment_date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'})} · {selectedVisit.specialty}
                </p>
              </div>
            </div>

            <SummarySection title="Symptoms Reported">
              <p>{selectedVisit.symptoms || "No symptoms were recorded for this visit."}</p>
            </SummarySection>

            <SummarySection title="AI Summary & Follow-up">
              {aiSummaryState === "loading" && (
                  <div className="flex items-center gap-2 text-muted-foreground py-4">
                      <Loader2 className="h-5 w-5 animate-spin" /> Generating your personalized summary...
                  </div>
              )}
              {aiSummaryState === "error" && (
                  <div className="flex items-center gap-2 text-urgent py-4">
                      <AlertTriangle className="h-5 w-5" /> Could not load the AI summary. Please try again later.
                  </div>
              )}
              {aiSummaryState === "ready" && aiSummaryData && (
                  <div className="whitespace-pre-wrap">{aiSummaryData}</div>
              )}
            </SummarySection>

            {visitPrescriptions.length > 0 && (
              <SummarySection title="Medication Prescribed">
                <ul className="space-y-2">
                  {visitPrescriptions.map((m, idx) => (
                    <li key={idx} className="flex items-start gap-3 rounded-lg border border-border p-3">
                      <Pill className="mt-0.5 h-4 w-4 text-success" />
                      <div>
                        <p className="font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {m.dosage}{m.duration ? ` · ${m.duration}` : ""}{m.instructions ? ` · ${m.instructions}` : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </SummarySection>
            )}
          </Card>

          <Card className="h-fit border-border p-5">
            <h3 className="font-semibold">Visit Details</h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Doctor</dt>
                <dd className="font-bold">Dr. {selectedVisit.doc_name}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Specialty</dt>
                <dd className="font-bold">{selectedVisit.specialty}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Date</dt>
                <dd className="font-bold">{new Date(selectedVisit.appointment_date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'})}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Time</dt>
                <dd className="font-bold">{selectedVisit.appointment_time?.substring(0,5)}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="font-bold text-success">{selectedVisit.status}</dd>
              </div>
            </dl>
            <div className="mt-5 rounded-xl gradient-ai p-4 text-ai-foreground">
              <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Prescriptions</p>
              <p className="text-2xl font-bold">{visitPrescriptions.length}</p>
              <p className="text-xs opacity-90">Medicines prescribed this visit</p>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

function SummarySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 border-t border-border pt-5">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="text-sm leading-relaxed text-foreground">{children}</div>
    </div>
  );
}
