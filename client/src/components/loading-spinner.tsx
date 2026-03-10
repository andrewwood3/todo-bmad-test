import './loading-spinner.css';

export function LoadingSpinner() {
  return (
    <div className="loading-spinner" role="status" aria-label="Loading todos">
      <div className="loading-spinner__circle" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
