import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogEntry } from "@shared/schema";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LogSymptomsDialog } from "@/components/log-symptoms-dialog.tsx";
import { Plus, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const energyLabels = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
  limitless: "Limitless",
};

export default function Symptoms() {
  const [showSymptomsDialog, setShowSymptomsDialog] = useState(false);

  const { data: logs, isLoading } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs"],
  });

  const symptomLogs = logs?.filter((log) => log.type === "symptom") || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold text-foreground">Symptoms</h1>
          <Button
            data-testid="button-log-symptoms"
            onClick={() => setShowSymptomsDialog(true)}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Log Symptoms
          </Button>
        </div>

        {symptomLogs.length === 0 ? (
          <Card className="p-12 text-center">
            <Activity className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold text-foreground mb-2">No symptoms logged yet</h2>
            <p className="text-muted-foreground mb-6">Start tracking your symptoms to identify patterns!</p>
            <Button
              data-testid="button-log-first-symptoms"
              onClick={() => setShowSymptomsDialog(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Log Your First Entry
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {symptomLogs.map((log) => {
              const data = log.data as any;
              
              return (
                <Card
                  key={log.id}
                  data-testid={`card-symptom-${log.id}`}
                  className="p-6 hover-elevate"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Activity className="w-6 h-6 text-primary" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-foreground">Daily Symptoms</h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(log.date), "MMMM d, yyyy")}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Pain Level</div>
                          <div className="text-sm font-semibold text-foreground">{data.painLevel}/5</div>
                        </div>

                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Energy Level</div>
                          <div className="text-sm font-semibold text-foreground capitalize">
                            {energyLabels[data.energyLevel as keyof typeof energyLabels]}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Mood</div>
                          <div className="text-sm font-semibold text-foreground">{data.mood}/5</div>
                        </div>

                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Sleep Quality</div>
                          <div className="text-sm font-semibold text-foreground">{data.sleep}/5</div>
                        </div>
                      </div>

                      {data.symptoms && data.symptoms.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-border">
                          <div className="text-xs text-muted-foreground mb-2">Physical Symptoms</div>
                          <div className="flex flex-wrap gap-2">
                            {data.symptoms.map((symptom: string) => (
                              <div
                                key={symptom}
                                className="px-3 py-1 rounded-full bg-muted text-foreground text-sm"
                              >
                                {symptom}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <LogSymptomsDialog open={showSymptomsDialog} onOpenChange={setShowSymptomsDialog} />
    </div>
  );
}
