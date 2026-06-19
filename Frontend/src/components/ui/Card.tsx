import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: boolean;
}

export function Card({ children, style, accent = false, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={`surface ${props.className ?? ""}`.trim()}
      style={{
        padding: "1rem",
        borderTopWidth: accent ? 3 : 1,
        borderTopColor: accent ? "var(--brand)" : undefined,
        ...style
      }}
    >
      {children}
    </div>
  );
}
