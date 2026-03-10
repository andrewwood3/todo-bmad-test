import './error-message.css';

interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onDismiss, onRetry }: ErrorMessageProps) {
  return (
    <div className="error-message" role="alert" aria-live="assertive">
      <p className="error-message__text">{message}</p>
      <div className="error-message__actions">
        {onRetry && (
          <button className="error-message__retry" onClick={onRetry}>
            Retry
          </button>
        )}
        <button className="error-message__dismiss" onClick={onDismiss} aria-label="Dismiss error">
          &times;
        </button>
      </div>
    </div>
  );
}
