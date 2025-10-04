import { useState } from "react";
import { CycleData } from "@shared/schema";
import { getPhaseForDate, getPhaseColor } from "@/lib/cycle";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalendarViewProps {
  cycleData: CycleData;
}

export function CalendarView({ cycleData }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const today = new Date();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground">
          {format(currentMonth, "MMMM yyyy")}
        </h3>
        <div className="flex gap-2">
          <Button
            data-testid="button-prev-month"
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            data-testid="button-next-month"
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-muted-foreground p-2">
            {day}
          </div>
        ))}

        {days.map((day, idx) => {
          const phase = getPhaseForDate(day, cycleData);
          const isToday = isSameDay(day, today);
          const isCurrentMonth = isSameMonth(day, currentMonth);

          return (
            <div
              key={idx}
              data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
              className={cn(
                "aspect-square rounded-lg p-1 sm:p-2 flex items-center justify-center text-sm font-medium transition-all",
                !isCurrentMonth && "opacity-30",
                isToday && "ring-2 ring-primary ring-offset-2",
                phase && getPhaseColor(phase),
                phase ? "text-white" : "text-foreground bg-muted/30"
              )}
            >
              {format(day, "d")}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-phase-menstrual" />
          <span className="text-xs text-muted-foreground">Menstrual</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-phase-follicular" />
          <span className="text-xs text-muted-foreground">Follicular</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-phase-ovulatory" />
          <span className="text-xs text-muted-foreground">Ovulatory</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-phase-luteal" />
          <span className="text-xs text-muted-foreground">Luteal</span>
        </div>
      </div>
    </div>
  );
}
