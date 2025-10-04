import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CycleData, insertCycleDataSchema, type InsertCycleData } from "@shared/schema";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Settings, LogOut } from "lucide-react";
import { useLocation } from "wouter";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { data: cycleData, isLoading: isLoadingCycle } = useQuery<CycleData>({
    queryKey: ["/api/user/cycle"],
  });

  const form = useForm<Partial<InsertCycleData>>({
    values: {
      cycleLength: cycleData?.cycleLength ?? 28,
      periodDuration: cycleData?.periodDuration ?? 5,
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<InsertCycleData>) => {
      return await apiRequest("PUT", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/cycle"] });
    },
  });

  async function onSubmit(data: Partial<InsertCycleData>) {
    try {
      setIsLoading(true);
      await updateMutation.mutateAsync(data);
      toast({
        title: "Profile updated",
        description: "Your cycle settings have been saved",
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Unable to update profile",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      setLocation("/login");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to logout",
      });
    }
  }

  if (isLoadingCycle) {
    return (
      <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold text-foreground">Profile</h1>
          <Button
            data-testid="button-logout"
            variant="outline"
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            {cycleData?.age && (
              <div className="pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">Age Range</div>
                <div className="text-foreground font-semibold">{cycleData.age}</div>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground">Cycle Settings</h3>
              </div>
              {!isEditing && (
                <Button
                  data-testid="button-edit-settings"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              )}
            </div>

            {isEditing ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="cycleLength"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Average Cycle Length (days)</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-cycle-length"
                            type="number"
                            min="21"
                            max="45"
                            value={field.value ?? 28}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 28)}
                            onBlur={field.onBlur}
                            disabled={field.disabled}
                            name={field.name}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="periodDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Period Duration (days)</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-period-duration"
                            type="number"
                            min="2"
                            max="10"
                            value={field.value ?? 5}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 5)}
                            onBlur={field.onBlur}
                            disabled={field.disabled}
                            name={field.name}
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
                      onClick={() => {
                        setIsEditing(false);
                        form.reset();
                      }}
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
                      {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Average Cycle Length</div>
                  <div className="text-lg font-semibold text-foreground">
                    {cycleData?.cycleLength || 28} days
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-1">Period Duration</div>
                  <div className="text-lg font-semibold text-foreground">
                    {cycleData?.periodDuration || 5} days
                  </div>
                </div>

                {cycleData?.lastPeriodStart && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Last Period Start</div>
                    <div className="text-lg font-semibold text-foreground">
                      {new Date(cycleData.lastPeriodStart).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>

          {cycleData?.goals && cycleData.goals.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Your Goals</h3>
              <div className="flex flex-wrap gap-2">
                {cycleData.goals.map((goal) => (
                  <div
                    key={goal}
                    className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                  >
                    {goal}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
