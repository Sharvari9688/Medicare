import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/lib/theme";
import { Moon, Sun, LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/patient/settings")({
  head: () => ({ meta: [{ title: "Settings — MediCare" }] }),
  component: Settings,
});

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-b border-border last:border-0">
      <div className="min-w-0"><p className="font-medium">{title}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
      <div>{children}</div>
    </div>
  );
}

function Settings() {
  const { theme, toggle } = useTheme();
  return (
    <AppShell role="patient">
      <PageHeader title="Settings" subtitle="Control your experience and privacy." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border p-6">
          <h3 className="mb-2 text-lg font-semibold">Appearance</h3>
          <Row title="Theme" desc="Switch between light and dark mode.">
            <Button variant="outline" onClick={toggle}>{theme === "dark" ? <><Sun className="mr-1.5 h-4 w-4" /> Light</> : <><Moon className="mr-1.5 h-4 w-4" /> Dark</>}</Button>
          </Row>
          <Row title="Language" desc="Set your preferred language.">
            <Select defaultValue="en"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">हिन्दी</SelectItem><SelectItem value="ta">தமிழ்</SelectItem></SelectContent></Select>
          </Row>
        </Card>

        <Card className="border-border p-6">
          <h3 className="mb-2 text-lg font-semibold">Notifications</h3>
          <Row title="Email notifications" desc="Appointment updates, summaries and reminders."><Switch defaultChecked /></Row>
          <Row title="Push notifications" desc="Real-time nudges on your device."><Switch defaultChecked /></Row>
          <Row title="SMS reminders" desc="Medication and appointment reminders."><Switch /></Row>
        </Card>

        <Card className="border-border p-6">
          <h3 className="mb-2 text-lg font-semibold">Privacy</h3>
          <Row title="Share anonymized data" desc="Help improve MediCare's AI features."><Switch /></Row>
          <Row title="Marketing emails" desc="Health tips, offers and product updates."><Switch /></Row>
        </Card>

        <Card className="border-border p-6">
          <h3 className="mb-2 text-lg font-semibold">Account</h3>
          <Row title="Log out" desc="Sign out from this device."><Button variant="outline" onClick={() => toast.success("Signed out")}><LogOut className="mr-1.5 h-4 w-4" /> Log out</Button></Row>
          <Row title="Delete account" desc="Permanently remove your account and data."><Button variant="destructive"><Trash2 className="mr-1.5 h-4 w-4" /> Delete</Button></Row>
        </Card>
      </div>
    </AppShell>
  );
}
