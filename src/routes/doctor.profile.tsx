import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor/profile")({
  head: () => ({ meta: [{ title: "Doctor Profile — MediCare" }] }),
  component: DProf,
});

function DProf() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/doctor/profile")
      .then(data => setProfile(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get("name"),
      specialty: formData.get("specialty"),
      qualification: formData.get("qualification"),
      experience: Number(formData.get("experience")),
      fee: Number(formData.get("fee")),
      bio: formData.get("bio"),
    };
    try {
      await apiFetch("/doctor/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      toast.success("Profile updated successfully.");
      setProfile({ ...profile, ...payload });
    } catch (err: any) {
      toast.error(err.toString());
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppShell role="doctor">
        <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </AppShell>
    );
  }

  const initials = profile?.name ? `${profile.name[0]}` : "?";

  return (
    <AppShell role="doctor">
      <PageHeader title="My profile" subtitle="Your public profile and clinical details." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="border-border p-6 text-center">
          <Avatar className="mx-auto h-24 w-24">
            <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold uppercase">{initials}</AvatarFallback>
          </Avatar>
          <h3 className="mt-4 text-lg font-semibold">Dr. {profile?.name}</h3>
          <p className="text-sm text-primary">{profile?.specialty || "Specialist"}</p>
          <p className="text-xs text-muted-foreground">{profile?.qualification || ""}</p>
          <div className="mt-3 flex justify-center gap-1 text-warning">{[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
          <p className="text-xs text-muted-foreground">4.9 · 342 reviews</p>
          <Badge className="mt-3 bg-success/15 text-success">On duty</Badge>
        </Card>

        <div className="space-y-6">
          <Card className="border-border p-6">
            <h3 className="mb-4 text-lg font-semibold">Public profile</h3>
            <form onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><Label>Full name</Label><Input name="name" defaultValue={profile?.name || ""} /></div>
                <div><Label>Specialization</Label><Input name="specialty" defaultValue={profile?.specialty || ""} /></div>
                <div><Label>Qualification</Label><Input name="qualification" defaultValue={profile?.qualification || ""} /></div>
                <div><Label>Experience (yrs)</Label><Input type="number" name="experience" defaultValue={profile?.experience || 0} /></div>
                <div><Label>Consultation fee (₹)</Label><Input type="number" name="fee" defaultValue={profile?.fee || 0} /></div>
                <div className="sm:col-span-2"><Label>Bio</Label><Textarea rows={4} name="bio" defaultValue={profile?.bio || ""} /></div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Button type="submit" disabled={saving} className="gradient-primary">
                  {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save changes"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
