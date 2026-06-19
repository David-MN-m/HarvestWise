import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = "primary", style, ...props }: ButtonProps) {
  const variantStyles: Record<Variant, React.CSSProperties> = {
    primary: {
      background: "linear-gradient(135deg, #8fd14f, #5fa832)",
      color: "#0a0f0d",
      border: "none",
      fontWeight: 700
    },
    secondary: {
      background: "transparent",
      color: "var(--lime)",
      border: "2px solid var(--lime)",
      fontWeight: 700
    },
    ghost: {
      background: "rgba(132, 207, 75, 0.12)",
      color: "#d9f4de",
      border: "1px solid rgba(132, 207, 75, 0.35)",
      fontWeight: 600
    },
    danger: {
      background: "rgba(255, 107, 107, 0.12)",
      color: "#ffd3d3",
      border: "1px solid rgba(255, 107, 107, 0.45)",
      fontWeight: 600
    }
  };

  return (
    <button
      {...props}
      style={{
        borderRadius: 12,
        padding: "0.7rem 1.2rem",
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.6 : 1,
        transition: "all 0.2s ease",
        ...variantStyles[variant],
        ...style
      }}
      onMouseEnter={(e) => {
        if (!props.disabled) {
          (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
          (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 16px rgba(133, 207, 75, 0.2)";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
      }}
    />
  );
}
