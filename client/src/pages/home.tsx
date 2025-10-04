import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CycleData } from "@shared/schema";
import { calculateCurrentPhase } from "@/lib/cycle";
import { CalendarView } from "@/components/calendar-view.tsx";
import { PhaseCard } from "@/components/phase-card.tsx";
import { LogPeriodDialog } from "@/components/log-period-dialog.tsx";
import { LogSymptomsDialog } from "@/components/log-symptoms-dialog.tsx";
import { Button } from "@/components/ui/button";
import { Calendar, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [showPeriodDialog, setShowPeriodDialog] = useState(false);
  const [showSymptomsDialog, setShowSymptomsDialog] = useState(false);

  const { data: cycleData, isLoading } = useQuery<CycleData>({
    queryKey: ["/api/user/cycle"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const phaseInfo = cycleData ? calculateCurrentPhase(cycleData) : null;

  return (
    <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {phaseInfo && <PhaseCard phaseInfo={phaseInfo} />}

        <div className="bg-card border border-card-border rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground">Your Cycle</h2>
            <div className="flex gap-2">
              <Button
                data-testid="button-log-period"
                variant="outline"
                size="sm"
                onClick={() => setShowPeriodDialog(true)}
                className="gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Log Period</span>
              </Button>
              <Button
                data-testid="button-log-symptoms"
                variant="outline"
                size="sm"
                onClick={() => setShowSymptomsDialog(true)}
                className="gap-2"
              >
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">Log Symptoms</span>
              </Button>
            </div>
          </div>

          {cycleData && <CalendarView cycleData={cycleData} />}
        </div>
      </div>

      <LogPeriodDialog open={showPeriodDialog} onOpenChange={setShowPeriodDialog} />
      <LogSymptomsDialog open={showSymptomsDialog} onOpenChange={setShowSymptomsDialog} />
    </div>
  );
}
