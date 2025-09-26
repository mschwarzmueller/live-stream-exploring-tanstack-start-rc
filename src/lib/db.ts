import { createServerOnlyFn } from '@tanstack/react-start'
import Database from 'better-sqlite3'

export const getDb = createServerOnlyFn(() => {
  const dbPath = process.env.DB_FILE_NAME

  const db = new Database(dbPath)

  db.exec(`
    PRAGMA journal_mode = WAL
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `)

  return db
})
