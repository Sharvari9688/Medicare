import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/admin/hours")({
  head: () => ({ meta: [{ title: "Working Hours — MediCare" }, { name: "robots", content: "noindex" }] }),
  component: WH,
});

const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

function WH() {
  return (
    <AppShell role="admin">
      <PageHeader title="Working hours" subtitle="Weekly schedule and slot configuration."
        actions={<Button className="gradient-primary">Save schedule</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="border-border p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Doctor</Label>
              <Select defaultValue="d1"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="d1">Dr. Ananya Sharma</SelectItem><SelectItem value="d2">Dr. Rohan Mehta</SelectItem></SelectContent></Select>
            </div>
            <div>
              <Label>Slot duration</Label>
              <Select defaultValue="30"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="15">15 min</SelectItem><SelectItem value="30">30 min</SelectItem><SelectItem value="45">45 min</SelectItem></SelectContent></Select>
            </div>
          </div>

          <div className="mt-6 divide-y divide-border">
            {days.map((d, i) => (
              <div key={d} className="grid gap-3 py-4 sm:grid-cols-[140px_1fr_1fr_auto] sm:items-center">
                <p className="font-medium">{d}</p>
                <div><Label className="text-xs text-muted-foreground">From</Label><Input type="time" defaultValue={i < 5 ? "10:00" : "11:00"} /></div>
                <div><Label className="text-xs text-muted-foreground">To</Label><Input type="time" defaultValue={i < 6 ? "18:00" : "15:00"} /></div>
                <div className="flex items-center gap-2"><Switch defaultChecked={i < 6} /><span className="text-xs text-muted-foreground">{i < 6 ? "Open" : "Closed"}</span></div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="h-fit border-border p-5">
          <h3 className="mb-3 text-sm font-semibold">Holidays this year</h3>
          <ul className="space-y-2 text-sm">
            {["Republic Day · 26 Jan","Holi · 06 Mar","Independence Day · 15 Aug","Diwali · 21 Oct","Christmas · 25 Dec"].map(h => (
              <li key={h} className="flex items-center justify-between rounded-lg border border-border p-2 text-xs"><span>{h}</span><span className="text-muted-foreground">Closed</span></li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
