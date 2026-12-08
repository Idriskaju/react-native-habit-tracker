export const createHabitsTable = `
  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    frequency TEXT NOT NULL,
    color TEXT NOT NULL,
    isCompleted INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL
  );
`;

export const createHabitHistoryTable = `
  CREATE TABLE IF NOT EXISTS habit_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habitId INTEGER NOT NULL,
    completionDate TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (habitId)
      REFERENCES habits(id)
      ON DELETE CASCADE,
    UNIQUE(habitId, completionDate)
  );
`;

export const createHabitHistoryIndex = `
  CREATE INDEX IF NOT EXISTS
  idx_habit_history_habit_date
  ON habit_history(habitId, completionDate);
`;