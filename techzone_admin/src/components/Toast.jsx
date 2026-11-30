export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="toast" data-testid="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}

