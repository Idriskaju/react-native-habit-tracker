import db from '../database/database';
import {
  DailyCompletion,
  HabitHistory,
  HabitStreak,
} from '../types/HabitHistory';
import {
  addDays,
  getLocalDateString,
  parseLocalDate,
} from '../utils/dateUtils';

interface HabitHistoryRow {
  id: number;
  habitId: number;
  completionDate: string;
  createdAt: string;
}

interface CompletionCountRow {
  completionDate: string;
  completed: number;
}

interface HabitCountRow {
  total: number;
}

interface CompletionDateRow {
  completionDate: string;
}


export async function completeHabitForDate(
  habitId: number,
  completionDate: string = getLocalDateString()
): Promise<void> {
  await db.runAsync(
    `
      INSERT OR IGNORE INTO habit_history (
        habitId,
        completionDate,
        createdAt
      )
      VALUES (?, ?, ?)
    `,
    habitId,
    completionDate,
    new Date().toISOString()
  );
}


export async function removeHabitCompletionForDate(
  habitId: number,
  completionDate: string = getLocalDateString()
): Promise<void> {
  await db.runAsync(
    `
      DELETE FROM habit_history
      WHERE habitId = ?
        AND completionDate = ?
    `,
    habitId,
    completionDate
  );
}


export async function isHabitCompletedForDate(
  habitId: number,
  completionDate: string = getLocalDateString()
): Promise<boolean> {
  const result =
    await db.getFirstAsync<HabitHistoryRow>(
      `
        SELECT
          id,
          habitId,
          completionDate,
          createdAt
        FROM habit_history
        WHERE habitId = ?
          AND completionDate = ?
        LIMIT 1
      `,
      habitId,
      completionDate
    );

  return result != null;
}


export async function toggleHabitForToday(
  habitId: number
): Promise<boolean> {
  const today = getLocalDateString();

  const isCompleted =
    await isHabitCompletedForDate(
      habitId,
      today
    );

  if (isCompleted) {
    await removeHabitCompletionForDate(
      habitId,
      today
    );

    return false;
  }

  await completeHabitForDate(
    habitId,
    today
  );

  return true;
}


export async function getHabitHistory(
  habitId: number
): Promise<HabitHistory[]> {
  return db.getAllAsync<HabitHistory>(
    `
      SELECT
        id,
        habitId,
        completionDate,
        createdAt
      FROM habit_history
      WHERE habitId = ?
      ORDER BY completionDate DESC
    `,
    habitId
  );
}


export async function getHabitStreak(
  habitId: number
): Promise<HabitStreak> {
  const history =
    await getHabitHistory(habitId);

  if (history.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalCompletions: 0,
    };
  }

  const uniqueDates = Array.from(
    new Set(
      history.map(
        (item) => item.completionDate
      )
    )
  ).sort();

  let longestStreak = 1;
  let runningStreak = 1;

  for (
    let index = 1;
    index < uniqueDates.length;
    index += 1
  ) {
    const previousDate = parseLocalDate(
      uniqueDates[index - 1]
    );

    const expectedNextDate =
      getLocalDateString(
        addDays(previousDate, 1)
      );

    if (
      uniqueDates[index] ===
      expectedNextDate
    ) {
      runningStreak += 1;

      longestStreak = Math.max(
        longestStreak,
        runningStreak
      );
    } else {
      runningStreak = 1;
    }
  }

  const completedDates =
    new Set(uniqueDates);

  let currentStreak = 0;
  let dateToCheck = new Date();

  const today =
    getLocalDateString(dateToCheck);


  if (!completedDates.has(today)) {
    dateToCheck = addDays(
      dateToCheck,
      -1
    );
  }

  while (
    completedDates.has(
      getLocalDateString(dateToCheck)
    )
  ) {
    currentStreak += 1;

    dateToCheck = addDays(
      dateToCheck,
      -1
    );
  }

  return {
    currentStreak,
    longestStreak,
    totalCompletions: uniqueDates.length,
  };
}


export async function getOverallStreak():
Promise<number> {
  const rows =
    await db.getAllAsync<CompletionDateRow>(
      `
        SELECT DISTINCT completionDate
        FROM habit_history
        ORDER BY completionDate DESC
      `
    );

  const completedDates = new Set(
    rows.map(
      (row) => row.completionDate
    )
  );

  let streak = 0;
  let dateToCheck = new Date();

  const today =
    getLocalDateString(dateToCheck);

  if (!completedDates.has(today)) {
    dateToCheck = addDays(
      dateToCheck,
      -1
    );
  }

  while (
    completedDates.has(
      getLocalDateString(dateToCheck)
    )
  ) {
    streak += 1;

    dateToCheck = addDays(
      dateToCheck,
      -1
    );
  }

  return streak;
}


export async function getWeeklyCompletionData():
Promise<DailyCompletion[]> {
  const today = new Date();

  const startDate = addDays(
    today,
    -6
  );

  const startDateString =
    getLocalDateString(startDate);

  const completionRows =
    await db.getAllAsync<CompletionCountRow>(
      `
        SELECT
          completionDate,
          COUNT(*) AS completed
        FROM habit_history
        WHERE completionDate >= ?
        GROUP BY completionDate
        ORDER BY completionDate ASC
      `,
      startDateString
    );

  const habitCountRow =
    await db.getFirstAsync<HabitCountRow>(
      `
        SELECT COUNT(*) AS total
        FROM habits
      `
    );

  const totalHabits = Number(
    habitCountRow?.total ?? 0
  );

  const completionMap = new Map<
    string,
    number
  >(
    completionRows.map((row) => [
      row.completionDate,
      Number(row.completed),
    ])
  );

  return Array.from(
    { length: 7 },
    (_, index) => {
      const date = addDays(
        startDate,
        index
      );

      const dateString =
        getLocalDateString(date);

      const completed =
        completionMap.get(dateString) ?? 0;

      const percentage =
        totalHabits === 0
          ? 0
          : Math.round(
              (completed / totalHabits) *
                100
            );

      return {
        date: dateString,
        completed,
        total: totalHabits,
        percentage,
      };
    }
  );
}


export async function deleteHabitHistory(
  habitId: number
): Promise<void> {
  await db.runAsync(
    `
      DELETE FROM habit_history
      WHERE habitId = ?
    `,
    habitId
  );
}