import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Check, ChevronLeft, ChevronRight, Paperclip, Sun, Cloud, Moon,
  CalendarCheck, CheckCircle2, Sparkles, FileText,
} from "lucide-react";
import { doctors } from "@/lib/mock-data"; // fallback shape
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/patient/book")({
  head: () => ({ meta: [{ title: "Book Appointment — MediCare" }] }),
  component: Book,
});

const steps = ["Doctor", "Date", "Time", "Symptoms", "Confirm"] as const;
const morning = ["09:00","09:30","10:00","10:30","11:00","11:30"];
const afternoon = ["12:00","12:30","14:00","14:30","15:00","15:30"];
const evening = ["16:00","16:30","17:00","18:00","18:30","19:00"];
const unavailable = new Set(["10:30","14:00","17:00"]);
const commonTags = ["Fever","Cough","Headache","Chest pain","Fatigue","Dizziness","Nausea","Rash"];

function Book() {
  const [step, setStep] = useState(0);
  const [apiDoctors, setApiDoctors] = useState<any[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState("11:00");
  const [symptoms, setSymptoms] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [booking, setBooking] = useState(false);
  const [doctorLeaves, setDoctorLeaves] = useState<string[]>([]);
  const nav = useNavigate();

  // Fetch real doctors from backend
  useEffect(() => {
    apiFetch("/patient/doctors").then(data => {
      setApiDoctors(data);
      if (data.length > 0) setSelectedDoctor(data[0]);
    }).catch(() => {
      // Fallback to mock data if API is not ready
      setApiDoctors(doctors as any);
      setSelectedDoctor(doctors[0] as any);
    });
  }, []);

  // Fetch leave dates when selected doctor changes
  useEffect(() => {
    if (selectedDoctor) {
      apiFetch(`/patient/doctors/${selectedDoctor.id}/leaves`)
        .then((data: any) => {
          setDoctorLeaves(data.map((l: any) => {
            if (l.leave_date) {
              const d = new Date(l.leave_date);
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const day = String(d.getDate()).padStart(2, '0');
              return `${year}-${month}-${day}`;
            }
            return l;
          }));
        })
        .catch(console.error);
    }
  }, [selectedDoctor]);

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !date) return;
    setBooking(true);
    try {
      await apiFetch("/patient/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          appointmentDate: date.toISOString().split("T")[0],
          appointmentTime: time,
          symptoms,
          tags
        })
      });
      setStep(4);
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setBooking(false);
    }
  };

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <AppShell role="patient">
      <PageHeader title="Book an appointment" subtitle="Just a few taps to book. You can reschedule anytime." />

      {/* Stepper */}
      <div className="mb-8 overflow-x-auto">
        <ol className="flex min-w-max items-center gap-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3">
              <div className={cn("flex h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold",
                i < step ? "bg-success text-success-foreground" : i === step ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white/25">
                  {i < step ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                {s}
              </div>
              {i < steps.length - 1 && <div className={cn("h-0.5 w-6", i < step ? "bg-success" : "bg-border")} />}
            </li>
          ))}
        </ol>
      </div>

      <Card className="border-border p-6 md:p-8">
        {/* Step 1: doctor */}
        {step === 0 && (
          <div>
            <h2 className="text-xl font-bold">Choose a doctor</h2>
            <p className="mt-1 text-sm text-muted-foreground">Top-rated clinicians available this week.</p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {apiDoctors.map((d) => {
                const active = selectedDoctor?.id === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDoctor(d)}
                    className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                      active ? "border-primary bg-primary/5 shadow-soft" : "border-border hover:border-primary/40 hover:bg-muted/50")}
                  >
                    <Avatar className="h-12 w-12"><AvatarFallback className={cn("font-semibold", d.color)}>{d.initials}</AvatarFallback></Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold">{d.name}</p>
                        {active && <span className="grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-2.5 w-2.5" /></span>}
                      </div>
                      <p className="text-sm text-primary">{d.specialty}</p>
                      <p className="text-xs text-muted-foreground">₹{d.fee} · {d.experience}y exp · ★ {d.rating}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: date */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold">Pick a date</h2>
            <p className="mt-1 text-sm text-muted-foreground">Available on {selectedDoctor?.hours || "Mon - Sat"}</p>
            <div className="mt-6 flex justify-center">
              <Calendar 
                mode="single" 
                selected={date} 
                onSelect={setDate} 
                disabled={(d) => {
                  const year = d.getFullYear();
                  const month = String(d.getMonth() + 1).padStart(2, '0');
                  const day = String(d.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  return doctorLeaves.includes(dateStr);
                }}
                className="rounded-xl border border-border p-3 pointer-events-auto" 
              />
            </div>
          </div>
        )}

        {/* Step 3: time */}
        {step === 2 && (
          <div>
            <h2 className="text-xl font-bold">Choose a time</h2>
            <p className="mt-1 text-sm text-muted-foreground">Unavailable slots are dimmed.</p>
            {[
              { label: "Morning", icon: Sun, list: morning },
              { label: "Afternoon", icon: Cloud, list: afternoon },
              { label: "Evening", icon: Moon, list: evening },
            ].map((g) => (
              <div key={g.label} className="mt-6">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground"><g.icon className="h-4 w-4" /> {g.label}</div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {g.list.map((t) => {
                    const disabled = unavailable.has(t);
                    const active = time === t;
                    return (
                      <button
                        key={t}
                        disabled={disabled}
                        onClick={() => setTime(t)}
                        className={cn("rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                          disabled ? "cursor-not-allowed border-border/50 bg-muted/30 text-muted-foreground line-through" :
                          active ? "border-primary bg-primary text-primary-foreground shadow-soft" :
                          "border-border hover:border-primary/40 hover:bg-primary/5")}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 4: symptoms */}
        {step === 3 && (
          <div>
            <h2 className="text-xl font-bold">Describe your symptoms</h2>
            <p className="mt-1 text-sm text-muted-foreground">The AI will summarize this for the doctor.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {commonTags.map((t) => {
                const on = tags.includes(t);
                return (
                  <button key={t} onClick={() => setTags((prev) => on ? prev.filter(x => x !== t) : [...prev, t])}
                    className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      on ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted")}>
                    #{t}
                  </button>
                );
              })}
            </div>
            <Textarea rows={6} maxLength={500} value={symptoms} onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g. Sharp chest pain radiating to left arm, started 3 days ago, worse in the morning…" className="mt-4" />
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <button className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-border px-3 py-1.5 hover:bg-muted"><Paperclip className="h-3.5 w-3.5" /> Attach report</button>
              <span>{symptoms.length}/500</span>
            </div>
          </div>
        )}

        {/* Step 5: confirm */}
        {step === 4 && (
          <div>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-success/15 text-success animate-pulse-ring">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-center text-2xl font-bold">Appointment booked!</h2>
            <p className="mt-1 text-center text-sm text-muted-foreground">You'll get a confirmation email shortly.</p>

            <Card className="mt-6 border-border bg-muted/30 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Doctor</p>
                  <p className="font-semibold">{selectedDoctor?.name}</p>
                  <p className="text-sm text-primary">{selectedDoctor?.specialty}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date & Time</p>
                  <p className="font-semibold">{date?.toDateString()}</p>
                  <p className="text-sm">{time}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Consultation Fee</p>
                  <p className="font-semibold">₹{selectedDoctor?.fee}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge className="bg-success/15 text-success">Confirmed</Badge>
                </div>
              </div>
            </Card>

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => nav({ to: "/patient/appointments" })}><FileText className="mr-1.5 h-4 w-4" /> View appointments</Button>
              <Button className="gradient-primary" onClick={() => nav({ to: "/patient" })}><CalendarCheck className="mr-1.5 h-4 w-4" /> Back to dashboard</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Actions */}
      {step < steps.length - 1 && (
        <div className="mt-6 flex justify-between">
          <Button variant="outline" disabled={step === 0 || booking} onClick={prev}><ChevronLeft className="mr-1 h-4 w-4" /> Back</Button>
          <Button className="gradient-primary" disabled={booking} onClick={() => { if (step === 3) handleBookAppointment(); else next(); }}>
            {booking ? "Booking..." : (step === 3 ? "Confirm booking" : "Continue")} <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}
    </AppShell>
  );
}
