import { useState } from 'react';
import './todo-input.css';

interface TodoInputProps {
  onAdd: (text: string) => Promise<void>;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAdd(trimmed);
      setText('');
    } catch {
      // error is handled by the hook; keep text so user can retry
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <label htmlFor="todo-text" className="sr-only">
        New todo
      </label>
      <input
        id="todo-text"
        type="text"
        className="todo-input__field"
        placeholder="What needs to be done?"
        value={text}
        onChange={e => setText(e.target.value)}
        disabled={isSubmitting}
        maxLength={500}
        autoFocus
      />
      <button
        type="submit"
        className="todo-input__button"
        disabled={!text.trim() || isSubmitting}
        aria-label="Add todo"
      >
        Add
      </button>
    </form>
  );
}
