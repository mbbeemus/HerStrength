import { PhaseInfo } from "@/lib/cycle";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Droplet, Sprout, Sun, Moon } from "lucide-react";

const phaseIcons = {
  menstrual: Droplet,
  follicular: Sprout,
  ovulatory: Sun,
  luteal: Moon,
};

const phaseGradients = {
  menstrual: "from-phase-menstrual/20 to-phase-menstrual/5",
  follicular: "from-phase-follicular/20 to-phase-follicular/5",
  ovulatory: "from-phase-ovulatory/20 to-phase-ovulatory/5",
  luteal: "from-phase-luteal/20 to-phase-luteal/5",
};

interface PhaseCardProps {
  phaseInfo: PhaseInfo;
}

export function PhaseCard({ phaseInfo }: PhaseCardProps) {
  const Icon = phaseIcons[phaseInfo.phase];

  return (
    <Card data-testid="card-phase" className={cn("border-2 overflow-hidden bg-gradient-to-br", phaseGradients[phaseInfo.phase])}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Icon className={cn("w-6 h-6", `text-phase-${phaseInfo.phase}`)} />
              <h2 data-testid="text-phase-name" className="text-2xl font-extrabold text-foreground">{phaseInfo.name}</h2>
            </div>
            <p className="text-muted-foreground text-sm">{phaseInfo.description}</p>
          </div>
          <div className="text-right">
            <div data-testid="text-day-in-cycle" className="text-3xl font-bold text-foreground">Day {phaseInfo.dayInCycle}</div>
            <div className="text-xs text-muted-foreground">
              {phaseInfo.dayInPhase} of {phaseInfo.totalDaysInPhase} in phase
            </div>
          </div>
        </div>

        <div className="space-y-4 mt-6">
          <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-2">Today's Recommendation</h3>
            <p className="text-sm text-foreground/90">{phaseInfo.recommendation}</p>
          </div>

          <details className="bg-background/50 backdrop-blur-sm rounded-lg">
            <summary className="p-4 cursor-pointer font-semibold text-foreground hover-elevate active-elevate-2 rounded-lg">
              Why this works
            </summary>
            <div className="px-4 pb-4">
              <p className="text-sm text-foreground/80">{phaseInfo.hormonalState}</p>
            </div>
          </details>
        </div>
      </div>
    </Card>
  );
}
