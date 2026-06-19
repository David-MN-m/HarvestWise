import { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function Select({ label, style, children, ...props }: SelectProps) {
  return (
    <label style={{ display: "grid", gap: "0.38rem" }}>
      {label ? <span style={{ fontWeight: 600, fontSize: 14, color: "var(--text)" }}>{label}</span> : null}
      <select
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
          cursor: "pointer",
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
      >
        {children}
      </select>
    </label>
  );
}
