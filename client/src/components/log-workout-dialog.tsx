import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { workoutLogSchema, type WorkoutLogInput } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2, Dumbbell, Zap, HeartPulse, Smile, BedDouble } from "lucide-react";
import { cn } from "@/lib/utils";

const ACTIVITY_TYPES = [
  { value: "strength", label: "Strength Training", icon: Dumbbell },
  { value: "hiit", label: "HIIT/Cardio", icon: Zap },
  { value: "endurance", label: "Endurance/Steady State", icon: HeartPulse },
  { value: "yoga", label: "Yoga / Pilates", icon: Smile },
  { value: "rest", label: "Rest Day", icon: BedDouble },
] as const;

const BODY_PARTS = ["Legs", "Upper Body/Push", "Back/Pull", "Full Body"];

interface LogWorkoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogWorkoutDialog({ open, onOpenChange }: LogWorkoutDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<WorkoutLogInput>({
    resolver: zodResolver(workoutLogSchema),
    defaultValues: {
      date: new Date(),
      activityType: "strength",
      bodyParts: [],
      rpe: 5,
      duration: 30,
    },
  });

  const logMutation = useMutation({
    mutationFn: async (data: WorkoutLogInput) => {
      return await apiRequest("POST", "/api/logs", {
        date: data.date,
        type: "workout",
        data: {
          activityType: data.activityType,
          bodyParts: data.bodyParts,
          rpe: data.rpe,
          duration: data.duration,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  async function onSubmit(data: WorkoutLogInput) {
    try {
      setIsLoading(true);
      await logMutation.mutateAsync(data);
      toast({
        title: "Workout logged",
        description: `Logged workout for ${format(data.date, "MMMM d, yyyy")}`,
      });
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Unable to log workout",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const activityType = form.watch("activityType");
  const bodyParts = form.watch("bodyParts") || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Workout</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          data-testid="button-date-picker"
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="activityType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Type</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {ACTIVITY_TYPES.map(({ value, label, icon: Icon }) => (
                        <button
                          key={value}
                          type="button"
                          data-testid={`button-activity-${value}`}
                          onClick={() => field.onChange(value)}
                          className={cn(
                            "p-4 rounded-lg border-2 font-medium transition-all hover-elevate active-elevate-2 flex flex-col items-center gap-2",
                            field.value === value
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-background text-foreground"
                          )}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="text-sm text-center">{label}</span>
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {activityType === "strength" && (
              <FormField
                control={form.control}
                name="bodyParts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body Parts (Select all that apply)</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-2">
                        {BODY_PARTS.map((part) => (
                          <button
                            key={part}
                            type="button"
                            data-testid={`button-bodypart-${part.toLowerCase().replace(/\s+/g, "-").replace(/\//g, "-")}`}
                            onClick={() => {
                              const current = field.value || [];
                              if (current.includes(part)) {
                                field.onChange(current.filter((p) => p !== part));
                              } else {
                                field.onChange([...current, part]);
                              }
                            }}
                            className={cn(
                              "p-3 rounded-lg border-2 text-left font-medium transition-all hover-elevate active-elevate-2",
                              bodyParts.includes(part)
                                ? "border-primary bg-primary/5 text-primary"
                                : "border-border bg-background text-foreground"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              {part}
                              {bodyParts.includes(part) && <CheckCircle2 className="w-5 h-5 flex-shrink-0 ml-2" />}
                            </div>
                          </button>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="rpe"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Perceived Exertion (RPE: 1 = Easy, 10 = Max Effort)</FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                          <button
                            key={level}
                            type="button"
                            data-testid={`button-rpe-${level}`}
                            onClick={() => field.onChange(level)}
                            className={cn(
                              "flex-1 py-3 rounded-lg border-2 font-bold text-sm transition-all hover-elevate active-elevate-2",
                              field.value === level
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-foreground"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Easy</span>
                        <span>Max Effort</span>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      data-testid="input-duration"
                      type="number"
                      min="1"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3">
              <Button
                data-testid="button-cancel"
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                data-testid="button-save"
                type="submit"
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
