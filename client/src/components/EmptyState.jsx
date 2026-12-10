export default function EmptyState({ title, message, children }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-12 text-center">
      <h2 className="font-medium">{title}</h2>
      {message && <p className="mt-1.5 max-w-md text-sm text-muted">{message}</p>}
      {children && <div className="mt-4 flex gap-2">{children}</div>}
    </div>
  );
}
