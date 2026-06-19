export function Spinner({ label }: { label?: string }) {
  return (
    <div style={{ display: "grid", gap: "0.7rem", justifyItems: "center" }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          border: "3px solid rgba(150, 214, 117, 0.2)",
          borderTopColor: "#85cf4b",
          animation: "spin 0.9s linear infinite"
        }}
      />
      {label ? <span className="muted">{label}</span> : null}
    </div>
  );
}
