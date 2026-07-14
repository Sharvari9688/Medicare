import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-soft">
        <HeartPulse className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-tight">MediCare</span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Health Cloud</span>
        </div>
      )}
    </div>
  );
}
