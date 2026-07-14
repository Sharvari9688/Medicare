import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/theme";
import { Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({ meta: [{ title: "Admin Profile — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: AS,
});

function AS() {
  const { theme, toggle } = useTheme();
  return (
    <AppShell role="admin">
      <PageHeader title="Admin Profile" subtitle="Manage your personal details and preferences." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Branding</h3>
          <div className="grid gap-4">
            <div><Label>Platform name</Label><Input defaultValue="MediCare Health Cloud" /></div>
            <div><Label>Support email</Label><Input defaultValue="support@medicare.health" /></div>
          </div>
        </Card>
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Appearance</h3>
          <div className="flex items-center justify-between py-2"><p className="font-medium">Dark mode</p><Button variant="outline" onClick={toggle}>{theme === "dark" ? <><Sun className="mr-1.5 h-4 w-4" /> Light</> : <><Moon className="mr-1.5 h-4 w-4" /> Dark</>}</Button></div>
        </Card>
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Feature flags</h3>
          {["AI symptom summary","AI visit summary","Online video consultations","Medication reminders"].map(l => (
            <div key={l} className="flex items-center justify-between border-b border-border py-3 last:border-0"><p className="text-sm">{l}</p><Switch defaultChecked /></div>
          ))}
        </Card>
      </div>
    </AppShell>
  );
}
