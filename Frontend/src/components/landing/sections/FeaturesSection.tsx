import { BarChart3, Bell, MapPinned, MessageSquare, Shield, Sparkles } from "lucide-react";

const features = [
  {
    icon: <Sparkles size={22} />,
    title: "AI recommendations",
    detail: "Weather-aware briefings for irrigation, fungal risk, heat stress, and open crop issues—rules-based today, OpenAI-enhanced when configured."
  },
  {
    icon: <MessageSquare size={22} />,
    title: "Farm assistant chat",
    detail: "Ask natural questions (“Should I irrigate tomorrow?”) with answers grounded in your synced data and crop records."
  },
  {
    icon: <MapPinned size={22} />,
    title: "Field mapping",
    detail: "Draw plot boundaries on satellite maps, store GeoJSON, and auto-calculate hectares for planning and reporting."
  },
  {
    icon: <BarChart3 size={22} />,
    title: "Analytics & reports",
    detail: "Plots, revenue, expenses, and trend snapshots in one operational dashboard."
  },
  {
    icon: <Bell size={22} />,
    title: "SMS & in-app alerts",
    detail: "Twilio texts for severe weather and urgent crop issues; all events also appear in your Alerts inbox."
  },
  {
    icon: <Shield size={22} />,
    title: "Role-based security",
    detail: "OWNER, MANAGER, STAFF, VET, and AGRONOMIST roles for safe collaboration across the team."
  }
];

export function FeaturesSection() {
  return (
    <section id="features" className="landing-section landing-section--alt">
      <div className="landing-section__inner">
        <span className="landing-tag">Features</span>
        <h2 className="landing-section__title">Everything in one connected platform</h2>
        <p className="landing-section__subtitle">
          Functional from the first login—no waiting for a custom integration project.
        </p>

        <div className="landing-features landing-features--grid">
          {features.map((f) => (
            <div key={f.title} className="landing-feature-card">
              <div className="landing-feature-card__icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
