import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PublicNavbar, PublicFooter } from "@/components/public-nav";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, Phone, MapPin, Clock, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — MediCare" }, { name: "description", content: "Get in touch with the MediCare team." }] }),
  component: Contact,
});

function Contact() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({
          first_name: formData.get("fn"),
          last_name: formData.get("ln"),
          email: formData.get("em"),
          subject: formData.get("sub"),
          message: formData.get("msg"),
        }),
        requiresAuth: false,
      });
      toast.success("Message sent — we'll be in touch shortly.");
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <PublicNavbar />
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">Contact</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">We'd love to hear from you</h1>
        <p className="mt-2 text-muted-foreground">Reach us for support, partnerships, or press enquiries.</p>

        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1.5fr]">
          <div className="space-y-4">
            {[
              { icon: Phone, l: "Phone", v: "+91 80 4567 8900" },
              { icon: Mail, l: "Email", v: "support@medicare.health" },
              { icon: MapPin, l: "Address", v: "Prestige Tech Park, Bengaluru" },
              { icon: Clock, l: "Hours", v: "24/7 support" },
            ].map((c) => (
              <Card key={c.l} className="flex items-center gap-4 border-border p-5">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><c.icon className="h-5 w-5" /></div>
                <div><p className="text-xs text-muted-foreground">{c.l}</p><p className="font-semibold">{c.v}</p></div>
              </Card>
            ))}
          </div>

          <Card className="border-border p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="fn">First name</Label><Input id="fn" name="fn" placeholder="Aarav" required /></div>
                <div><Label htmlFor="ln">Last name</Label><Input id="ln" name="ln" placeholder="Sharma" required /></div>
              </div>
              <div><Label htmlFor="em">Email</Label><Input id="em" name="em" type="email" placeholder="you@example.com" required /></div>
              <div><Label htmlFor="sub">Subject</Label><Input id="sub" name="sub" placeholder="How can we help?" required /></div>
              <div><Label htmlFor="msg">Message</Label><Textarea id="msg" name="msg" rows={5} placeholder="Tell us more…" required /></div>
              <Button type="submit" disabled={loading} className="w-full gradient-primary">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : <><Send className="mr-1.5 h-4 w-4" /> Send message</>}
              </Button>
            </form>
          </Card>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
