import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "../../ui/Button";

const included = [
  "Unlimited farms & field plots",
  "Weather sync (public data)",
  "AI recommendations & chat",
  "Pest/disease photo diagnose",
  "Dashboard, alerts & analytics",
  "Docker-ready self-host option"
];

export function PricingSection() {
  return (
    <section id="pricing" className="landing-section">
      <div className="landing-section__inner landing-section__inner--narrow">
        <span className="landing-tag">Pricing</span>
        <h2 className="landing-section__title">Start free while we grow with early adopters</h2>
        <p className="landing-section__subtitle">
          No credit card for the starter tier. Upgrade paths for teams and cooperatives coming soon.
        </p>

        <div className="landing-pricing-card">
          <div className="landing-pricing-card__header">
            <h3>Starter</h3>
            <p className="landing-pricing-card__price">
              $0 <span>/ month</span>
            </p>
            <p className="landing-pricing-card__desc">For individual farmers and pilot cooperatives</p>
          </div>
          <ul className="landing-pricing-card__list">
            {included.map((item) => (
              <li key={item}>
                <Check size={18} color="var(--lime-dark)" />
                {item}
              </li>
            ))}
          </ul>
          <Link to="/register">
            <Button style={{ width: "100%", marginTop: 8 }}>Create free account</Button>
          </Link>
          <p className="landing-pricing-card__note">
            Optional: add your OpenAI API key for advanced vision diagnosis (you control usage and billing).
          </p>
        </div>
      </div>
    </section>
  );
}
