import { useLocation } from "wouter";
import { Calendar, Dumbbell, Activity, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Calendar, label: "Calendar", testId: "nav-calendar" },
  { path: "/workouts", icon: Dumbbell, label: "Workouts", testId: "nav-workouts" },
  { path: "/symptoms", icon: Activity, label: "Symptoms", testId: "nav-symptoms" },
  { path: "/profile", icon: User, label: "Profile", testId: "nav-profile" },
];

export function BottomNav() {
  const [location, setLocation] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border md:hidden z-50">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <button
              key={item.path}
              data-testid={item.testId}
              onClick={() => setLocation(item.path)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full transition-colors hover-elevate active-elevate-2",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
