import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export function Input({ label, hint, style, ...props }: InputProps) {
  return (
    <label style={{ display: "grid", gap: "0.38rem" }}>
      {label ? <span style={{ fontWeight: 600, fontSize: 14, color: "var(--text)" }}>{label}</span> : null}
      <input
        {...props}
        style={{
          width: "100%",
          borderRadius: 10,
          border: "2px solid transparent",
          borderColor: "rgba(150, 214, 117, 0.24)",
          background: "rgba(10, 33, 24, 0.85)",
          color: "#e8f6ec",
          padding: "0.7rem 0.9rem",
          outline: "none",
          transition: "all 0.2s ease",
          ...style
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "#85cf4b";
          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(133, 207, 75, 0.1)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "rgba(150, 214, 117, 0.24)";
          e.currentTarget.style.boxShadow = "none";
        }}
      />
      {hint ? <small className="muted">{hint}</small> : null}
    </label>
  );
}
