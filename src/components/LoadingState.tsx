import { Loader } from "lucide-react";
import "./LoadingState.css";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Resolving API resources..." }: LoadingStateProps) {
  return (
    <div className="loading-state">
      <Loader size={32} className="loading-state__spinner" />
      <p className="loading-state__message">{message}</p>
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="loading-state loading-state--error">
      <p className="loading-state__error-text">{error}</p>
      {onRetry && (
        <button className="loading-state__retry" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
