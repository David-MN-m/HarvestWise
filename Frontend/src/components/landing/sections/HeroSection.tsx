import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "../../ui/Button";
import { DashboardPreview } from "../DashboardPreview";

export function HeroSection() {
  return (
    <section id="home" className="landing-hero">
      <div className="landing-hero__bg" />
      <div className="landing-hero__grid-overlay" />
      <div className="landing-hero__content">
        <div>
          <p className="landing-eyebrow">HarvestWise Technologies</p>
          <h1 className="landing-hero__headline">
            Smarter Farming.
            <br />
            <span>Stronger Future.</span>
          </h1>
          <p className="landing-hero__sub">
            Sync live weather and regional farm data before your sensors go in the ground. Our AI turns that into daily
            recommendations—and identifies pests from a single photo.
          </p>
          <ul className="landing-hero__bullets">
            <li>Automatic weather sync from public data (Open-Meteo)</li>
            <li>AI insights for irrigation, risk, and crop health</li>
            <li>Snap-and-diagnose pests & diseases</li>
          </ul>
          <div className="landing-hero__cta">
            <Link to="/register">
              <Button style={{ padding: "0.85rem 1.5rem", fontSize: 15 }}>
                Start free <ArrowRight size={18} style={{ marginLeft: 6, verticalAlign: "middle" }} />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" style={{ padding: "0.85rem 1.5rem", color: "#fff", borderColor: "rgba(255,255,255,0.5)" }}>
                <Play size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
                View demo
              </Button>
            </Link>
          </div>
        </div>
        <div className="landing-hero__preview">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}
