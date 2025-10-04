import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { symptomLogSchema, type SymptomLogInput } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SYMPTOMS = [
  "Bloating / Fluid Retention",
  "Headache / Migraine",
  "Breast Tenderness",
  "Food Cravings",
  "Insomnia / Poor Sleep",
];

const ENERGY_LEVELS = ["low", "moderate", "high", "limitless"] as const;

interface LogSymptomsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogSymptomsDialog({ open, onOpenChange }: LogSymptomsDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SymptomLogInput>({
    resolver: zodResolver(symptomLogSchema),
    defaultValues: {
      date: new Date(),
      painLevel: 1,
      energyLevel: "moderate",
      mood: 3,
      sleep: 3,
      symptoms: [],
    },
  });

  const logMutation = useMutation({
    mutationFn: async (data: SymptomLogInput) => {
      return await apiRequest("POST", "/api/logs", {
        date: data.date,
        type: "symptom",
        data: {
          painLevel: data.painLevel,
          energyLevel: data.energyLevel,
          mood: data.mood,
          sleep: data.sleep,
          symptoms: data.symptoms,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  async function onSubmit(data: SymptomLogInput) {
    try {
      setIsLoading(true);
      await logMutation.mutateAsync(data);
      toast({
        title: "Symptoms logged",
        description: `Logged symptoms for ${format(data.date, "MMMM d, yyyy")}`,
      });
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Unable to log symptoms",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const symptoms = form.watch("symptoms");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Symptoms</DialogTitle>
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
              name="painLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pain Level (1 = None, 5 = Severe)</FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <button
                            key={level}
                            type="button"
                            data-testid={`button-pain-${level}`}
                            onClick={() => field.onChange(level)}
                            className={cn(
                              "flex-1 py-3 rounded-lg border-2 font-bold transition-all hover-elevate active-elevate-2",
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
                        <span>None</span>
                        <span>Severe</span>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="energyLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Energy Level</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 gap-2">
                      {ENERGY_LEVELS.map((level) => (
                        <button
                          key={level}
                          type="button"
                          data-testid={`button-energy-${level}`}
                          onClick={() => field.onChange(level)}
                          className={cn(
                            "p-3 rounded-lg border-2 font-medium capitalize transition-all hover-elevate active-elevate-2",
                            field.value === level
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-background text-foreground"
                          )}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mood"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mood (1 = Low, 5 = Great)</FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <button
                            key={level}
                            type="button"
                            data-testid={`button-mood-${level}`}
                            onClick={() => field.onChange(level)}
                            className={cn(
                              "flex-1 py-3 rounded-lg border-2 font-bold transition-all hover-elevate active-elevate-2",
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
                        <span>Low</span>
                        <span>Great</span>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sleep"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sleep Quality (1 = Poor, 5 = Excellent)</FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <button
                            key={level}
                            type="button"
                            data-testid={`button-sleep-${level}`}
                            onClick={() => field.onChange(level)}
                            className={cn(
                              "flex-1 py-3 rounded-lg border-2 font-bold transition-all hover-elevate active-elevate-2",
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
                        <span>Poor</span>
                        <span>Excellent</span>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="symptoms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Physical Symptoms (Select all that apply)</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-1 gap-2">
                      {SYMPTOMS.map((symptom) => (
                        <button
                          key={symptom}
                          type="button"
                          data-testid={`button-symptom-${symptom.toLowerCase().replace(/\s+/g, "-").replace(/\//g, "-")}`}
                          onClick={() => {
                            const current = field.value || [];
                            if (current.includes(symptom)) {
                              field.onChange(current.filter((s) => s !== symptom));
                            } else {
                              field.onChange([...current, symptom]);
                            }
                          }}
                          className={cn(
                            "p-3 rounded-lg border-2 text-left font-medium transition-all hover-elevate active-elevate-2",
                            symptoms.includes(symptom)
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-background text-foreground"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            {symptom}
                            {symptoms.includes(symptom) && <CheckCircle2 className="w-5 h-5 flex-shrink-0 ml-2" />}
                          </div>
                        </button>
                      ))}
                    </div>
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
