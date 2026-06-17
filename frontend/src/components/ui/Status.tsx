export function ApiMessage({ message, tone = "danger" }: { message?: string; tone?: "danger" | "success" }) {
  if (!message) return null;
  return <div className={`notice ${tone}`}>{message}</div>;
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <div className="state">{label}</div>;
}

export function EmptyState({ label }: { label: string }) {
  return <div className="state muted">{label}</div>;
}
