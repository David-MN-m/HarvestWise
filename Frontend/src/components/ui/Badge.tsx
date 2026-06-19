export function Badge({
  text,
  children,
  tone = "default"
}: {
  text?: string;
  children?: React.ReactNode;
  tone?: "default" | "ok" | "warn" | "success" | "warning" | "danger" | "neutral";
}) {
  const tones = {
    default: { bg: "rgba(143, 209, 79, 0.12)", border: "rgba(143, 209, 79, 0.35)", color: "#d8f5ce" },
    ok: { bg: "rgba(72, 181, 108, 0.18)", border: "rgba(72, 181, 108, 0.45)", color: "#bbf4cf" },
    success: { bg: "rgba(72, 181, 108, 0.18)", border: "rgba(72, 181, 108, 0.45)", color: "#bbf4cf" },
    warn: { bg: "rgba(245, 166, 35, 0.15)", border: "rgba(245, 166, 35, 0.45)", color: "#ffe8b4" },
    warning: { bg: "rgba(245, 166, 35, 0.15)", border: "rgba(245, 166, 35, 0.45)", color: "#ffe8b4" },
    danger: { bg: "rgba(255, 107, 107, 0.15)", border: "rgba(255, 107, 107, 0.45)", color: "#ffc4c4" },
    neutral: { bg: "rgba(155, 181, 166, 0.12)", border: "rgba(155, 181, 166, 0.35)", color: "#c5d5cc" }
  };
  const palette = tones[tone === "success" ? "success" : tone === "warning" ? "warning" : tone === "danger" ? "danger" : tone === "neutral" ? "neutral" : tone === "ok" ? "ok" : tone === "warn" ? "warn" : "default"];
  const label = text ?? children;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 999,
        border: `1px solid ${palette.border}`,
        background: palette.bg,
        color: palette.color,
        padding: "0.18rem 0.52rem",
        fontSize: 12,
        fontWeight: 700
      }}
    >
      {label}
    </span>
  );
}
