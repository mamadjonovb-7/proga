export interface Habit {
  id: string;
  name: string;
  category: string;
  unit: string;
  dailyGoal: number;
  count: number;
  history: Record<string, number>;
  createdAt: string;
  lastResetAt?: string;
}

export interface DayStat {
  dateKey: string;
  shortWeekday: string;
  dayNumber: number;
  fullDateLabel: string;
  value: number;
  goalMet: boolean;
}

export interface HabitStats {
  totalAllTime: number;
  currentCounter: number;
  todayCount: number;
  currentStreak: number;
  bestStreak: number;
  completionRate14Days: number;
  completedDays14: number;
  averagePerDay14: number;
  activeDaysCount: number;
  last14Days: DayStat[];
  last28Days: DayStat[];
}

export type AppTab = 'habits' | 'stats';

export interface HabitTemplate {
  name: string;
  category: string;
  unit: string;
  dailyGoal: number;
}
