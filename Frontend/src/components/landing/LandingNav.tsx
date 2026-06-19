import { Link, useLocation } from "react-router-dom";
import { BrandLogo } from "../brand/BrandLogo";
import { Button } from "../ui/Button";

const navLinks = [
  { hash: "#home", label: "Home" },
  { hash: "#about", label: "About" },
  { hash: "#solutions", label: "Solutions" },
  { hash: "#features", label: "Features" },
  { hash: "#pricing", label: "Pricing" },
  { hash: "#contact", label: "Contact" }
];

export function LandingNav() {
  const { hash } = useLocation();

  return (
    <header className="landing-nav">
      <div className="landing-nav__inner">
        <Link to="/">
          <BrandLogo size="sm" variant="light" />
        </Link>
        <nav className="landing-nav__links" aria-label="Main">
          {navLinks.map((item) => (
            <a
              key={item.hash}
              href={item.hash}
              className={`landing-nav__link ${hash === item.hash || (item.hash === "#home" && !hash) ? "landing-nav__link--active" : ""}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link to="/login" className="landing-nav__link" style={{ border: "none" }}>
            Sign In
          </Link>
          <Link to="/register">
            <Button style={{ borderRadius: 10, padding: "0.6rem 1.25rem" }}>Get Started</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
