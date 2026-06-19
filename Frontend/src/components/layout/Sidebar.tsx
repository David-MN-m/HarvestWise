import { NavLink } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  Camera,
  Cpu,
  LayoutDashboard,
  MapPinned,
  Settings,
  Sparkles,
  Sprout
} from "lucide-react";
import { BrandLogo } from "../brand/BrandLogo";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/fields", label: "Fields", icon: MapPinned },
  { to: "/sensors", label: "Sensors", icon: Cpu },
  { to: "/insights", label: "Insights", icon: Sparkles },
  { to: "/diagnose", label: "Crop Diagnose", icon: Camera },
  { to: "/alerts", label: "Alerts", icon: AlertTriangle },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/crops", label: "Crops", icon: Sprout },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <aside className="sidebar">
      <BrandLogo size="sm" showTagline={false} variant="dark" />

      <nav className="sidebar__nav" aria-label="App navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
          >
            <item.icon size={20} strokeWidth={2} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ marginTop: "auto", padding: "0.5rem 0.85rem", fontSize: 11, color: "var(--text-muted)" }}>
        v0.1.0 · harvestwise.tech
      </div>
    </aside>
  );
}
