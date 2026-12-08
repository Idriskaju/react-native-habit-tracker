export interface HabitHistory {
  id: number;
  habitId: number;
  completionDate: string;
  createdAt: string;
}

export interface DailyCompletion {
  date: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface HabitStreak {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
}