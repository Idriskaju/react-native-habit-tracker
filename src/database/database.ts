import * as SQLite from 'expo-sqlite';

import {
  createHabitsTable,
  createHabitHistoryIndex,
  createHabitHistoryTable,
} from './schema';

const db = SQLite.openDatabaseSync(
  'HabitTracker.db'
);

export async function initializeDatabase(): Promise<void> {
  try {
    await db.execAsync(`
      PRAGMA foreign_keys = ON;

      ${createHabitsTable}
      ${createHabitHistoryTable}
      ${createHabitHistoryIndex}
    `);

    console.log('Database initialized successfully.');
  } catch (error) {
    console.error(
      'Unable to initialize database:',
      error
    );

    throw error;
  }
}

export default db;