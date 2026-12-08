export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Wellness'
  | 'Productivity'
  | 'Other';

export type HabitFrequency = 'Daily' | 'Weekly';

export interface Habit {
  id: number;
  title: string;
  description: string | null;
  category: HabitCategory;
  frequency: HabitFrequency;
  color: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface CreateHabitInput {
  title: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  color: string;
  isCompleted?: boolean;
}

export interface UpdateHabitInput {
  title: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  color: string;
  isCompleted: boolean;
}