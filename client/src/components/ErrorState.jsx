import { AlertCircle } from 'lucide-react';

export default function ErrorState({ message, onRetry, children }) {
  return (
    <div className="panel flex flex-col items-start gap-3 p-6" role="alert">
      <div className="flex items-center gap-2 font-medium">
        <AlertCircle size={18} className="text-red-600" aria-hidden="true" />
        Couldn't load this data
      </div>
      <p className="text-sm text-muted">{message}</p>
      <div className="flex gap-2">
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Try again
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
