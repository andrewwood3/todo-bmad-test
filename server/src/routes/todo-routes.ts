import { Router, Request, Response } from 'express';
import { getAllTodos, createTodo, toggleTodo, deleteTodo } from '../models/todo-model.js';

const router = Router();

const MAX_TEXT_LENGTH = 500;

router.get('/todos', (_req: Request, res: Response) => {
  const todos = getAllTodos();
  res.json(todos);
});

router.post('/todos', (req: Request, res: Response) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ error: 'Text is required and must be a non-empty string' });
    return;
  }

  const trimmed = text.trim();
  if (trimmed.length > MAX_TEXT_LENGTH) {
    res.status(400).json({ error: `Text must be ${MAX_TEXT_LENGTH} characters or fewer` });
    return;
  }

  const todo = createTodo(trimmed);
  res.status(201).json(todo);
});

router.patch('/todos/:id', (req: Request, res: Response) => {
  const todo = toggleTodo(req.params.id);
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.json(todo);
});

router.delete('/todos/:id', (req: Request, res: Response) => {
  const deleted = deleteTodo(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.status(204).send();
});

export default router;
