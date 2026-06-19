import logoMark from "../../assets/brand-mark.svg";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  variant?: "light" | "dark";
}

const sizes = { sm: 36, md: 48, lg: 64 };

export function BrandLogo({ size = "md", showTagline = false, variant = "light" }: BrandLogoProps) {
  const px = sizes[size];
  const harvestColor = variant === "light" ? "#fff" : "var(--text)";
  const wiseColor = variant === "light" ? "var(--lime)" : "var(--lime)";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: size === "sm" ? 8 : 12 }}>
      <img src={logoMark} alt="" width={px} height={px} style={{ display: "block" }} />
      <div>
        <div style={{ lineHeight: 1.1, fontWeight: 800, fontSize: size === "lg" ? 22 : size === "md" ? 18 : 15 }}>
          <span style={{ color: harvestColor }}>Harvest</span>
          <span style={{ color: wiseColor }}>Wise</span>
        </div>
        <div
          style={{
            fontSize: size === "lg" ? 9 : 8,
            letterSpacing: "0.22em",
            color: variant === "light" ? "rgba(255,255,255,0.75)" : "var(--text-muted)",
            fontWeight: 600,
            marginTop: 2
          }}
        >
          TECHNOLOGIES
        </div>
        {showTagline ? (
          <p style={{ margin: "6px 0 0", fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>
            Smart Farming. Better Decisions. Greater Harvests.
          </p>
        ) : null}
      </div>
    </div>
  );
}
