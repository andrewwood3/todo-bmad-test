import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

interface TodoRow {
  id: string;
  text: string;
  completed: number;
  created_at: string;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

function rowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    text: row.text,
    completed: row.completed === 1,
    createdAt: row.created_at,
  };
}

export function getAllTodos(): Todo[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM todos ORDER BY created_at DESC').all() as TodoRow[];
  return rows.map(rowToTodo);
}

export function createTodo(text: string): Todo {
  const db = getDb();
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO todos (id, text) VALUES (?, ?)');
  stmt.run(id, text);
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow;
  return rowToTodo(row);
}

export function toggleTodo(id: string): Todo | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow | undefined;
  if (!existing) return null;

  const newCompleted = existing.completed === 1 ? 0 : 1;
  db.prepare('UPDATE todos SET completed = ? WHERE id = ?').run(newCompleted, id);
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow;
  return rowToTodo(row);
}

export function deleteTodo(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  return result.changes > 0;
}
