import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/patient/profile")({
  head: () => ({ meta: [{ title: "Profile — MediCare" }] }),
  component: Profile,
});

function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/patient/profile")
      .then(data => setProfile(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const payload = {
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      date_of_birth: formData.get("date_of_birth"),
      gender: formData.get("gender"),
      blood_group: formData.get("blood_group"),
    };
    try {
      await apiFetch("/patient/profile", {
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
      <AppShell role="patient">
        <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </AppShell>
    );
  }

  const initials = profile?.first_name ? `${profile.first_name[0]}${profile.last_name?.[0] || ""}` : "?";

  return (
    <AppShell role="patient">
      <PageHeader title="My profile" subtitle="Keep your personal and medical details up to date." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="border-border p-6 text-center">
          <Avatar className="mx-auto h-24 w-24">
            <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold uppercase">{initials}</AvatarFallback>
          </Avatar>
          <h3 className="mt-4 text-lg font-semibold">{profile?.first_name} {profile?.last_name}</h3>
          <p className="text-sm text-muted-foreground">{profile?.email}</p>
          <Badge className="mt-3 bg-success/15 text-success">Verified</Badge>
          <div className="mt-6 space-y-2 text-left text-sm">
            <div className="flex justify-between border-b border-border py-2"><span className="text-muted-foreground">Blood group</span><span className="font-medium">{profile?.blood_group || "—"}</span></div>
            <div className="flex justify-between border-b border-border py-2"><span className="text-muted-foreground">Gender</span><span className="font-medium">{profile?.gender || "—"}</span></div>
            <div className="flex justify-between border-b border-border py-2"><span className="text-muted-foreground">DOB</span><span className="font-medium">{profile?.date_of_birth || "—"}</span></div>
          </div>
          <Button variant="outline" className="mt-6 w-full">Change photo</Button>
        </Card>

        <div className="space-y-6">
          <Card className="border-border p-6">
            <h3 className="mb-4 text-lg font-semibold">Personal information</h3>
            <form onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>First name</Label><Input name="first_name" defaultValue={profile?.first_name || ""} /></div>
                <div><Label>Last name</Label><Input name="last_name" defaultValue={profile?.last_name || ""} /></div>
                <div><Label>Email (Cannot change)</Label><Input disabled defaultValue={profile?.email || ""} /></div>
                <div><Label>Phone</Label><Input name="phone" defaultValue={profile?.phone || ""} /></div>
                <div><Label>Gender</Label><Input name="gender" defaultValue={profile?.gender || ""} /></div>
                <div><Label>Blood Group</Label><Input name="blood_group" defaultValue={profile?.blood_group || ""} /></div>
                <div><Label>Date of Birth</Label><Input name="date_of_birth" type="date" defaultValue={profile?.date_of_birth || ""} /></div>
                <div className="sm:col-span-2"><Label>Address</Label><Input name="address" defaultValue={profile?.address || ""} /></div>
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
