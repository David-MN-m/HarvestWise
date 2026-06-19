import { Link } from "react-router-dom";
import { Globe2, LineChart, Users } from "lucide-react";
import { Button } from "../../ui/Button";

const pillars = [
  {
    icon: <Globe2 size={26} />,
    title: "Data before devices",
    text: "Every farm gets value on day one: weather, forecasts, and operational context from your location—no hardware required to start."
  },
  {
    icon: <LineChart size={26} />,
    title: "Decisions, not dashboards only",
    text: "HarvestWise analyzes weather + your crops + alerts and tells you what to do next—in plain language farmers can act on."
  },
  {
    icon: <Users size={26} />,
    title: "Built for real teams",
    text: "Owners, managers, agronomists, and field staff each get the right access as you scale from one plot to many farms."
  }
];

export function AboutSection() {
  return (
    <section id="about" className="landing-section landing-section--alt">
      <div className="landing-section__inner">
        <span className="landing-tag">About us</span>
        <h2 className="landing-section__title">Farm intelligence that meets you where you are</h2>
        <p className="landing-section__subtitle">
          HarvestWise Technologies bridges the gap between public agricultural data and your day-to-day field work. We
          believe every grower deserves the same quality of insight as large commercial operations—starting with weather
          and AI guidance, then growing with your sensors and records.
        </p>

        <div className="landing-pillars">
          {pillars.map((p) => (
            <article key={p.title} className="landing-pillar">
              <div className="landing-feature-card__icon">{p.icon}</div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>

        <div className="landing-cta-band">
          <p>Ready to see it on your farm coordinates?</p>
          <Link to="/register">
            <Button>Create your farm profile</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
