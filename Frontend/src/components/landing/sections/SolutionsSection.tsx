import { Link } from "react-router-dom";
import { Camera, CloudRain, Cpu, Sprout } from "lucide-react";

const solutions = [
  {
    icon: <CloudRain size={28} />,
    title: "Weather & public data sync",
    problem: "Forecasts are scattered across apps and don't tie to your plots.",
    solution:
      "Sync pulls Google Weather when configured, otherwise Open-Meteo (free). Temperature, humidity, rain, wind, and 7-day outlook feed AI recommendations and SMS alerts.",
    outcome: "Plan irrigation, spraying, and harvest windows with confidence."
  },
  {
    icon: <Sprout size={28} />,
    title: "Crop lifecycle intelligence",
    problem: "Spreadsheets don't warn you when stages slip or issues pile up.",
    solution:
      "Track crops by plot and growth stage. Open issues and activities inform weekly AI briefings tailored to your mix of fields.",
    outcome: "Catch delays early and align labor with the season."
  },
  {
    icon: <Camera size={28} />,
    title: "Pest & disease diagnosis",
    problem: "Unknown leaf spots cost yield when identification is slow.",
    solution:
      "Photograph affected tissue in the field—even offline. AI identifies pests when online; urgent cases trigger SMS. Results log to your crop record.",
    outcome: "Act in hours, not weeks—especially when extension visits are scarce."
  },
  {
    icon: <Cpu size={28} />,
    title: "IoT-ready foundation",
    problem: "Sensor projects stall when software isn't ready first.",
    solution:
      "Start with public data; add soil moisture and other sensors when hardware arrives. The same dashboard scales with you.",
    outcome: "A single platform from prototype plot to connected farm."
  }
];

export function SolutionsSection() {
  return (
    <section id="solutions" className="landing-section">
      <div className="landing-section__inner">
        <span className="landing-tag">Solutions</span>
        <h2 className="landing-section__title">End-to-end tools for modern growers</h2>
        <p className="landing-section__subtitle">
          Each module works alone or together—from your first weather sync to full field mapping and sensor networks.
        </p>

        <div className="landing-solutions">
          {solutions.map((s) => (
            <article key={s.title} className="landing-solution-card">
              <div className="landing-solution-card__icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <dl>
                <dt>Challenge</dt>
                <dd>{s.problem}</dd>
                <dt>How HarvestWise helps</dt>
                <dd>{s.solution}</dd>
                <dt>Outcome</dt>
                <dd className="landing-solution-card__outcome">{s.outcome}</dd>
              </dl>
            </article>
          ))}
        </div>

        <p className="landing-section__footer-link">
          <Link to="/register">Explore solutions on your farm →</Link>
        </p>
      </div>
    </section>
  );
}
