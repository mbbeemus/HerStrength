import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogEntry } from "@shared/schema";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LogWorkoutDialog } from "@/components/log-workout-dialog.tsx";
import { Plus, Dumbbell, Zap, HeartPulse, Smile, BedDouble } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const activityIcons = {
  strength: Dumbbell,
  hiit: Zap,
  endurance: HeartPulse,
  yoga: Smile,
  rest: BedDouble,
};

const activityLabels = {
  strength: "Strength Training",
  hiit: "HIIT/Cardio",
  endurance: "Endurance/Steady State",
  yoga: "Yoga / Pilates",
  rest: "Rest Day",
};

export default function Workouts() {
  const [showWorkoutDialog, setShowWorkoutDialog] = useState(false);

  const { data: logs, isLoading } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs"],
  });

  const workoutLogs = logs?.filter((log) => log.type === "workout") || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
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
          <h1 className="text-3xl font-extrabold text-foreground">Workouts</h1>
          <Button
            data-testid="button-log-workout"
            onClick={() => setShowWorkoutDialog(true)}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Log Workout
          </Button>
        </div>

        {workoutLogs.length === 0 ? (
          <Card className="p-12 text-center">
            <Dumbbell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold text-foreground mb-2">No workouts logged yet</h2>
            <p className="text-muted-foreground mb-6">Start tracking your workouts to see your progress!</p>
            <Button
              data-testid="button-log-first-workout"
              onClick={() => setShowWorkoutDialog(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Log Your First Workout
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {workoutLogs.map((log) => {
              const data = log.data as any;
              const Icon = activityIcons[data.activityType as keyof typeof activityIcons];
              
              return (
                <Card
                  key={log.id}
                  data-testid={`card-workout-${log.id}`}
                  className="p-6 hover-elevate"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-foreground">
                            {activityLabels[data.activityType as keyof typeof activityLabels]}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(log.date), "MMMM d, yyyy")}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        {data.bodyParts && data.bodyParts.length > 0 && (
                          <div>
                            <div className="text-xs text-muted-foreground mb-1">Body Parts</div>
                            <div className="text-sm font-semibold text-foreground">
                              {data.bodyParts.join(", ")}
                            </div>
                          </div>
                        )}
                        
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">RPE</div>
                          <div className="text-sm font-semibold text-foreground">{data.rpe}/10</div>
                        </div>

                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Duration</div>
                          <div className="text-sm font-semibold text-foreground">{data.duration} min</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <LogWorkoutDialog open={showWorkoutDialog} onOpenChange={setShowWorkoutDialog} />
    </div>
  );
}
