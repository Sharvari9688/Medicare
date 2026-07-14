import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicNavbar, PublicFooter } from "@/components/public-nav";
import { Card } from "@/components/ui/card";
import { HeartPulse, Shield, Users, Sparkles, Target, Award } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — MediCare" }, { name: "description", content: "Learn about MediCare, a modern healthcare cloud for patients, doctors and clinics." }] }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen">
      <PublicNavbar />
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">About us</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Care, connected. From first symptom to full recovery.</h1>
        <p className="mt-4 text-lg text-muted-foreground">MediCare is a healthcare cloud that unifies appointments, prescriptions, follow-ups and AI-assisted summaries so that no detail is ever lost between visits.</p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-16 sm:px-6 md:grid-cols-3 lg:px-8">
        {[
          { icon: Target, title: "Our mission", desc: "Make quality healthcare accessible, transparent and continuous for every patient." },
          { icon: HeartPulse, title: "Our approach", desc: "Human-first care augmented by ethical, transparent AI. Never a replacement, always an amplifier." },
          { icon: Shield, title: "Our promise", desc: "Your data belongs to you. Every byte is encrypted, auditable and revocable." },
        ].map((v) => (
          <Card key={v.title} className="border-border p-6"><v.icon className="h-8 w-8 text-primary" /><h3 className="mt-4 font-semibold">{v.title}</h3><p className="mt-1 text-sm text-muted-foreground">{v.desc}</p></Card>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <Card className="border-border p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-4">
            {[{v:"2M+",l:"Patients served"},{v:"500+",l:"Verified doctors"},{v:"120+",l:"Partner clinics"},{v:"98%",l:"Satisfaction"}].map((s)=>(
              <div key={s.l}><p className="text-4xl font-bold tracking-tight text-primary">{s.v}</p><p className="mt-1 text-sm text-muted-foreground">{s.l}</p></div>
            ))}
          </div>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
