import db from '../database/database';
import {
  CreateHabitInput,
  Habit,
  UpdateHabitInput,
} from '../types/Habit';
import {
  isHabitCompletedForDate,
  toggleHabitForToday,
} from './HabitHistoryService';
import {
  getLocalDateString,
} from '../utils/dateUtils';

interface HabitDatabaseRow {
  id: number;
  title: string;
  description: string | null;
  category: string;
  frequency: string;
  color: string;
  isCompleted: number;
  createdAt: string;
}

const mapHabitRow = (row: HabitDatabaseRow): Habit => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: row.category as Habit['category'],
  frequency: row.frequency as Habit['frequency'],
  color: row.color,
  isCompleted: row.isCompleted === 1,
  createdAt: row.createdAt,
});

export async function createHabit(
  habit: CreateHabitInput
): Promise<number> {
  const title = habit.title.trim();

  if (!title) {
    throw new Error('Habit title is required.');
  }

  const result = await db.runAsync(
    `INSERT INTO habits
      (
        title,
        description,
        category,
        frequency,
        color,
        isCompleted,
        createdAt
      )
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      habit.description?.trim() || null,
      habit.category,
      habit.frequency,
      habit.color,
      0,
      new Date().toISOString(),
    ]
  );

  return result.lastInsertRowId;
}

export async function getAllHabits():
Promise<Habit[]> {
  const today =
    getLocalDateString();

  return db.getAllAsync<Habit>(
    `
      SELECT
        habits.id,
        habits.title,
        habits.description,
        habits.category,
        habits.frequency,
        habits.color,
        habits.createdAt,
        CASE
          WHEN habit_history.id IS NOT NULL
          THEN 1
          ELSE 0
        END AS isCompleted
      FROM habits
      LEFT JOIN habit_history
        ON habits.id = habit_history.habitId
        AND habit_history.completionDate = ?
      ORDER BY habits.createdAt DESC
    `,
    today
  );
}

export async function getHabitById(
  habitId: number
): Promise<Habit | null> {
  const row = await db.getFirstAsync<HabitDatabaseRow>(
    `SELECT *
     FROM habits
     WHERE id = ?`,
    [habitId]
  );

  return row ? mapHabitRow(row) : null;
}

export async function updateHabit(
  habitId: number,
  habit: UpdateHabitInput
): Promise<void> {
  const title = habit.title?.trim();

  if (!title) {
    throw new Error('Habit title is required.');
  }

  await db.runAsync(
    `UPDATE habits
     SET title = ?,
         description = ?,
         category = ?,
         frequency = ?,
         color = ?,
         isCompleted = ?
     WHERE id = ?`,
    [
      title,
      habit.description?.trim() || null,
      habit.category,
      habit.frequency,
      habit.color,
      habit.isCompleted ? 1 : 0,
      habitId,
    ]
  );
}

export async function toggleHabitCompletion(
  habitId: number
): Promise<void> {
  console.log(
    'toggleHabitForToday type:',
    typeof toggleHabitForToday
  );
  const isCompleted =
    await toggleHabitForToday(habitId);

  await db.runAsync(
    `
      UPDATE habits
      SET isCompleted = ?
      WHERE id = ?
    `,
    isCompleted ? 1 : 0,
    habitId
  );
}

export async function deleteHabit(
  habitId: number
): Promise<void> {
  await db.runAsync(
    `DELETE FROM habits
     WHERE id = ?`,
    [habitId]
  );
}

export async function searchHabits(
  searchText: string
): Promise<Habit[]> {
  const searchValue = `%${searchText.trim()}%`;

  const rows = await db.getAllAsync<HabitDatabaseRow>(
    `SELECT *
     FROM habits
     WHERE title LIKE ?
        OR description LIKE ?
        OR category LIKE ?
     ORDER BY isCompleted ASC, createdAt DESC`,
    [searchValue, searchValue, searchValue]
  );

  return rows.map(mapHabitRow);
}

export async function getHabitProgress(): Promise<{
  total: number;
  completed: number;
  percentage: number;
}> {
  const row = await db.getFirstAsync<{
    total: number;
    completed: number;
  }>(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(isCompleted), 0) AS completed
     FROM habits`
  );

  const total = row?.total ?? 0;
  const completed = row?.completed ?? 0;

  return {
    total,
    completed,
    percentage:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
//temp

export async function seedSampleHabits(): Promise<void> {
  const result = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM habits'
  );

  if ((result?.total ?? 0) > 0) {
    return;
  }

  const sampleHabits: CreateHabitInput[] = [
    {
      title: 'Drink water',
      description: 'Drink eight glasses of water',
      category: 'Health',
      frequency: 'Daily',
      color: '#38BDF8',
    },
    {
      title: 'Read for 20 minutes',
      description: 'Read a book or study material',
      category: 'Learning',
      frequency: 'Daily',
      color: '#A78BFA',
    },
    {
      title: 'Morning exercise',
      description: 'Complete a short workout',
      category: 'Fitness',
      frequency: 'Daily',
      color: '#34D399',
    },
  ];

  for (const habit of sampleHabits) {
    await createHabit(habit);
  }
}