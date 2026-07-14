import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";
import { Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/doctor/settings")({
  head: () => ({ meta: [{ title: "Settings — MediCare" }] }),
  component: DS,
});

function DS() {
  const { theme, toggle } = useTheme();
  return (
    <AppShell role="doctor">
      <PageHeader title="Settings" subtitle="Preferences for your clinician account." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Appearance</h3>
          <div className="flex items-center justify-between border-b border-border py-3"><div><p className="font-medium">Theme</p><p className="text-xs text-muted-foreground">Light or dark.</p></div><Button variant="outline" onClick={toggle}>{theme === "dark" ? <><Sun className="mr-1.5 h-4 w-4" /> Light</> : <><Moon className="mr-1.5 h-4 w-4" /> Dark</>}</Button></div>
        </Card>
        <Card className="border-border p-6">
          <h3 className="mb-4 text-lg font-semibold">Notifications</h3>
          {["Email alerts","New appointments","AI summary ready","Follow-up reminders"].map(l => (
            <div key={l} className="flex items-center justify-between border-b border-border py-3 last:border-0"><p className="text-sm">{l}</p><Switch defaultChecked /></div>
          ))}
        </Card>
      </div>
    </AppShell>
  );
}
