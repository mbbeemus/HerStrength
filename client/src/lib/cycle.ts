import { CycleData } from "@shared/schema";
import { differenceInDays, addDays, startOfDay } from "date-fns";

export type Phase = "menstrual" | "follicular" | "ovulatory" | "luteal";

export interface PhaseInfo {
  phase: Phase;
  dayInPhase: number;
  totalDaysInPhase: number;
  dayInCycle: number;
  name: string;
  color: string;
  description: string;
  recommendation: string;
  hormonalState: string;
}

export function calculateCurrentPhase(cycleData: CycleData): PhaseInfo | null {
  if (!cycleData.lastPeriodStart || !cycleData.cycleLength || !cycleData.periodDuration) {
    return null;
  }

  const lastPeriodStart = startOfDay(new Date(cycleData.lastPeriodStart));
  const today = startOfDay(new Date());
  const daysSinceStart = differenceInDays(today, lastPeriodStart);
  
  const P = cycleData.periodDuration;
  const CL = cycleData.cycleLength;
  
  let adjustedDayInCycle = daysSinceStart % CL;
  if (adjustedDayInCycle < 0) {
    adjustedDayInCycle += CL;
  }
  
  const dayInCycle = adjustedDayInCycle + 1;

  if (dayInCycle <= P) {
    return {
      phase: "menstrual",
      dayInPhase: dayInCycle,
      totalDaysInPhase: P,
      dayInCycle,
      name: "Menstrual Phase",
      color: "phase-menstrual",
      description: "Low Progesterone & Estrogen",
      recommendation: "Focus on recovery and low-impact movement. Gentle exercises like walking, stretching, or light yoga are ideal. Avoid high-volume or heavy weight training unless energy levels feel exceptional.",
      hormonalState: "Energy is typically lowest, but symptoms can vary. Moderate, light exercise can help reduce pain and improve mood, but listen to your body.",
    };
  } else if (dayInCycle <= CL - 14) {
    const dayInPhase = dayInCycle - P;
    return {
      phase: "follicular",
      dayInPhase,
      totalDaysInPhase: CL - 14 - P,
      dayInCycle,
      name: "Follicular Phase",
      color: "phase-follicular",
      description: "Estrogen rises, energy & strength peak",
      recommendation: "This is the time to go heavy and hard! Focus on strength training, power lifting, and HIIT. Your body is primed for muscle building and high-intensity work.",
      hormonalState: "Estrogen increases, leading to higher energy, strength, and pain tolerance. You often experience greater strength gains and better recovery, making it the perfect time to maximize muscle building stimulus.",
    };
  } else if (dayInCycle === CL - 13) {
    return {
      phase: "ovulatory",
      dayInPhase: 1,
      totalDaysInPhase: 1,
      dayInCycle,
      name: "Ovulatory Phase",
      color: "phase-ovulatory",
      description: "Peak Estrogen, LH Surge, brief strength dip/peak",
      recommendation: "Maximize your high energy with your heaviest lifts and PR attempts. Be mindful of form, especially with exercises requiring high joint stability (like deep squats/lunges), due to hormonal changes.",
      hormonalState: "Peak estrogen with brief energy spike. Estrogen is at its highest, promoting peak performance, but a slight increase in ligament laxity suggests careful execution of high-stability exercises.",
    };
  } else {
    const dayInPhase = dayInCycle - (CL - 13);
    return {
      phase: "luteal",
      dayInPhase,
      totalDaysInPhase: 13,
      dayInCycle,
      name: "Luteal Phase",
      color: "phase-luteal",
      description: "Progesterone rises, core temp rises, energy dips",
      recommendation: "Shift focus to endurance, moderate steady-state cardio, and maintenance strength. Avoid overheating. Prioritize recovery and reduce intensity and volume as the phase progresses.",
      hormonalState: "Progesterone dominates, increasing resting heart rate and core body temperature, and decreasing energy/endurance. Lower intensity exercise is recommended due to reduced performance capacity, increased fatigue, and a rise in core body temperature.",
    };
  }
}

export function getPhaseForDate(date: Date, cycleData: CycleData): Phase | null {
  if (!cycleData.lastPeriodStart || !cycleData.cycleLength || !cycleData.periodDuration) {
    return null;
  }

  const lastPeriodStart = startOfDay(new Date(cycleData.lastPeriodStart));
  const checkDate = startOfDay(date);
  const daysSinceStart = differenceInDays(checkDate, lastPeriodStart);
  
  const P = cycleData.periodDuration;
  const CL = cycleData.cycleLength;
  
  let adjustedDayInCycle = daysSinceStart % CL;
  if (adjustedDayInCycle < 0) {
    adjustedDayInCycle += CL;
  }
  
  const dayInCycle = adjustedDayInCycle + 1;

  if (dayInCycle <= P) return "menstrual";
  if (dayInCycle <= CL - 14) return "follicular";
  if (dayInCycle === CL - 13) return "ovulatory";
  return "luteal";
}

export function getPhaseName(phase: Phase): string {
  const names = {
    menstrual: "Menstrual Phase",
    follicular: "Follicular Phase",
    ovulatory: "Ovulatory Phase",
    luteal: "Luteal Phase",
  };
  return names[phase];
}

export function getPhaseColor(phase: Phase): string {
  const colors = {
    menstrual: "bg-phase-menstrual",
    follicular: "bg-phase-follicular",
    ovulatory: "bg-phase-ovulatory",
    luteal: "bg-phase-luteal",
  };
  return colors[phase];
}

export function getNextPeriodDate(cycleData: CycleData): Date | null {
  if (!cycleData.lastPeriodStart || !cycleData.cycleLength) {
    return null;
  }

  const lastPeriodStart = new Date(cycleData.lastPeriodStart);
  return addDays(lastPeriodStart, cycleData.cycleLength);
}
