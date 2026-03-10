import { useTodos } from './hooks/use-todos';
import { TodoInput } from './components/todo-input';
import { TodoList } from './components/todo-list';
import { LoadingSpinner } from './components/loading-spinner';
import { ErrorMessage } from './components/error-message';
import './App.css';

function App() {
  const { todos, isLoading, error, addTodo, toggleTodo, removeTodo, clearError, retry } = useTodos();

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Todo</h1>
      </header>
      <main className="app__main">
        <TodoInput onAdd={addTodo} />
        {error && (
          <ErrorMessage
            message={error}
            onDismiss={clearError}
            onRetry={isLoading ? undefined : retry}
          />
        )}
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <TodoList todos={todos} onToggle={toggleTodo} onDelete={removeTodo} />
        )}
      </main>
    </div>
  );
}

export default App;
