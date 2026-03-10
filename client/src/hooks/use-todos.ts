import { useState, useEffect, useCallback } from 'react';
import type { Todo } from '../types/todo';
import * as api from '../api/todos';

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const loadTodos = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.fetchTodos();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load todos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = useCallback(async (text: string) => {
    setError(null);
    try {
      const todo = await api.createTodo(text);
      setTodos(prev => [todo, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create todo');
      throw err;
    }
  }, []);

  const toggleTodo = useCallback(async (id: string) => {
    setError(null);
    try {
      const updated = await api.toggleTodo(id);
      setTodos(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update todo');
    }
  }, []);

  const removeTodo = useCallback(async (id: string) => {
    setError(null);
    try {
      await api.deleteTodo(id);
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete todo');
    }
  }, []);

  return { todos, isLoading, error, addTodo, toggleTodo, removeTodo, clearError, retry: loadTodos };
}
