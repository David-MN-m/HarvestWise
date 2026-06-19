import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";

export function ContactSection() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <section id="contact" className="landing-section landing-section--alt">
      <div className="landing-section__inner">
        <span className="landing-tag">Contact</span>
        <h2 className="landing-section__title">Talk to our team</h2>
        <p className="landing-section__subtitle">
          Partnerships, cooperatives, and enterprise deployments—we respond within two business days.
        </p>

        <div className="landing-contact-grid">
          <div className="landing-contact-info">
            <p>
              <Mail size={18} /> hello@harvestwise.tech
            </p>
            <p>
              <Phone size={18} /> +234 (demo) 800 HARVEST
            </p>
            <p>
              <MapPin size={18} /> Lagos · Nairobi · Remote-first
            </p>
          </div>

          <form className="landing-contact-form" onSubmit={onSubmit}>
            <Input label="Name" required placeholder="Your name" />
            <Input label="Email" type="email" required placeholder="you@farm.co" />
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--forest)" }}>Message</span>
              <textarea
                required
                rows={4}
                placeholder="Tell us about your farm size, crops, and goals..."
                style={{
                  borderRadius: 10,
                  border: "1px solid rgba(12, 61, 46, 0.2)",
                  padding: "0.75rem",
                  fontFamily: "inherit",
                  resize: "vertical"
                }}
              />
            </label>
            <Button type="submit" disabled={sent}>
              {sent ? "Message queued (demo)" : "Send message"}
            </Button>
            {sent ? (
              <p style={{ margin: 0, fontSize: 13, color: "var(--lime-dark)" }}>
                Thanks! In production this form would email our team—for now, reach us at hello@harvestwise.tech
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
