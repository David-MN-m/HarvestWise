import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "./Card";
import { Button } from "./Button";

export function EmptyState({
  title,
  message,
  action,
  actionLabel,
  actionTo
}: {
  title: string;
  message: string;
  action?: ReactNode;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <Card accent style={{ textAlign: "center", padding: "3rem 1rem" }}>
      <div style={{ color: "var(--brand)", fontSize: 48, marginBottom: "1rem" }}>🌾</div>
      <h3 style={{ margin: "0 0 0.75rem", color: "var(--text)", fontSize: 18, fontWeight: 700 }}>{title}</h3>
      <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 14, maxWidth: 400, marginLeft: "auto", marginRight: "auto" }}>
        {message}
      </p>
      {action ? <div style={{ marginTop: 20 }}>{action}</div> : null}
      {!action && actionLabel && actionTo ? (
        <div style={{ marginTop: 20 }}>
          <Link to={actionTo}>
            <Button>{actionLabel}</Button>
          </Link>
        </div>
      ) : null}
    </Card>
  );
}
