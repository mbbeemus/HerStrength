import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingSchema, type OnboardingInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const GOALS = [
  "Optimize strength gains",
  "Reduce fatigue/symptoms",
  "Achieve cycle regularity",
  "Just track my cycle",
];

const AGE_RANGES = ["Under 18", "18-25", "26-39", "40-55", "Over 55"];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);

  const form = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      age: "",
      lastPeriodStart: new Date(),
      cycleLength: 28,
      periodDuration: 5,
      goals: [],
    },
  });

  const onboardingMutation = useMutation({
    mutationFn: async (data: OnboardingInput) => {
      return await apiRequest("POST", "/api/user/onboarding", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/cycle"] });
      setLocation("/");
    },
  });

  async function onSubmit(data: OnboardingInput) {
    try {
      await onboardingMutation.mutateAsync(data);
      toast({
        title: "Welcome to HerStrength!",
        description: "Your profile is set up. Let's start tracking!",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Unable to complete onboarding",
      });
    }
  }

  const handleNext = async () => {
    let fieldsToValidate: any[] = [];
    if (step === 1) fieldsToValidate = ["age"];
    if (step === 2) fieldsToValidate = ["lastPeriodStart"];
    if (step === 3) fieldsToValidate = ["cycleLength"];
    if (step === 4) fieldsToValidate = ["periodDuration"];

    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      if (step < 5) {
        setStep(step + 1);
      } else {
        form.handleSubmit(onSubmit)();
      }
    }
  };

  const goals = form.watch("goals");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-chart-2/10 p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">Welcome to HerStrength!</h1>
          <p className="text-muted-foreground">Let's personalize your experience</p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors",
                    step >= s
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
                </div>
                {s < 5 && (
                  <div
                    className={cn(
                      "h-1 flex-1 mx-2 rounded transition-colors",
                      step > s ? "bg-primary" : "bg-muted"
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-8 shadow-lg">
          <Form {...form}>
            <form className="space-y-6">
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">What is your age range?</h2>
                  <p className="text-muted-foreground text-sm">This helps us provide age-appropriate guidance</p>
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {AGE_RANGES.map((range) => (
                              <button
                                key={range}
                                type="button"
                                data-testid={`button-age-${range.toLowerCase().replace(/\s+/g, "-")}`}
                                onClick={() => field.onChange(range)}
                                className={cn(
                                  "p-4 rounded-lg border-2 text-left font-medium transition-all hover-elevate active-elevate-2",
                                  field.value === range
                                    ? "border-primary bg-primary/5 text-primary"
                                    : "border-border bg-background text-foreground"
                                )}
                              >
                                {range}
                              </button>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">When did your last period start?</h2>
                  <p className="text-muted-foreground text-sm">This establishes Day 1 for all calculations</p>
                  <FormField
                    control={form.control}
                    name="lastPeriodStart"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormControl>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                data-testid="button-date-picker"
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal h-auto py-4",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-5 w-5" />
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">What is your average cycle length?</h2>
                  <p className="text-muted-foreground text-sm">Typical range is 21-45 days (average is 28)</p>
                  <FormField
                    control={form.control}
                    name="cycleLength"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="space-y-3">
                            <Input
                              data-testid="input-cycle-length"
                              type="number"
                              min="21"
                              max="45"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 28)}
                              className="text-lg py-6"
                            />
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>21 days</span>
                              <span className="font-semibold text-foreground">{field.value} days</span>
                              <span>45 days</span>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">How long does your period usually last?</h2>
                  <p className="text-muted-foreground text-sm">Typical range is 2-10 days (average is 5)</p>
                  <FormField
                    control={form.control}
                    name="periodDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="space-y-3">
                            <Input
                              data-testid="input-period-duration"
                              type="number"
                              min="2"
                              max="10"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 5)}
                              className="text-lg py-6"
                            />
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>2 days</span>
                              <span className="font-semibold text-foreground">{field.value} days</span>
                              <span>10 days</span>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">What are your primary goals?</h2>
                  <p className="text-muted-foreground text-sm">Select all that apply</p>
                  <FormField
                    control={form.control}
                    name="goals"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {GOALS.map((goal) => (
                              <button
                                key={goal}
                                type="button"
                                data-testid={`button-goal-${goal.toLowerCase().replace(/\s+/g, "-").replace(/\//g, "-")}`}
                                onClick={() => {
                                  const current = field.value || [];
                                  if (current.includes(goal)) {
                                    field.onChange(current.filter((g) => g !== goal));
                                  } else {
                                    field.onChange([...current, goal]);
                                  }
                                }}
                                className={cn(
                                  "p-4 rounded-lg border-2 text-left font-medium transition-all hover-elevate active-elevate-2",
                                  goals.includes(goal)
                                    ? "border-primary bg-primary/5 text-primary"
                                    : "border-border bg-background text-foreground"
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  {goal}
                                  {goals.includes(goal) && <CheckCircle2 className="w-5 h-5 flex-shrink-0 ml-2" />}
                                </div>
                              </button>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                {step > 1 && (
                  <Button
                    data-testid="button-back"
                    type="button"
                    variant="outline"
                    onClick={() => setStep(step - 1)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                )}
                <Button
                  data-testid="button-next"
                  type="button"
                  onClick={handleNext}
                  className="flex-1"
                  disabled={onboardingMutation.isPending}
                >
                  {step === 5 ? (onboardingMutation.isPending ? "Completing..." : "Complete Setup") : "Next"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
