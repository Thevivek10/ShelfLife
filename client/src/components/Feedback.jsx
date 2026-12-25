export function Loading({ children = 'Loading…' }) {
  return (
    <p className="muted" role="status">
      {children}
    </p>
  );
}

export function ErrorMessage({ children, onRetry }) {
  if (!children) return null;
  return (
    <div className="message message-error" role="alert">
      <span>{children}</span>
      {onRetry && (
        <button type="button" className="button-quiet" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function SuccessMessage({ children }) {
  return (
    <div role="status">{children && <p className="message message-success">{children}</p>}</div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}
